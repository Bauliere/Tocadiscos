import java.util.*;
import java.nio.file.*;
import dev.omalauncher.widgets.lang.*;
import dev.omalauncher.widgets.lang.Compiler;

// JVM harness for owl.jar. Host simulates Android media events, gestures and a
// monotonic clock. It checks emitted drawing operations, not GPU shader pixels.
public class SurcoSmoke implements Host {
  static final Json json=Json.INSTANCE;
  static Value parse(String src){return json.parse(src);}
  static Value num(double n){return parse(Double.toString(n));}
  static String text(Value v){return ValueKt.text(v);}
  static String show(Value v){return v==null?"?":v instanceof Col || v instanceof Lst ? v.toString():json.write(v,512);}
  static double n(Value v){return ValueKt.num(v);}
  final Program p;
  int themeAccent=0xff7458c6;
  int tileSide=360;
  double now=100;
  boolean indicator,star;
  final List<Value> uniforms=new ArrayList<>();
  final List<Value> images=new ArrayList<>();
  final List<String> stamps=new ArrayList<>();
  final List<String> copy=new ArrayList<>();
  final Map<String,Integer> slot=new LinkedHashMap<>();
  final Map<Integer,Value> data=new HashMap<>();
  final List<String> calls=new ArrayList<>();
  final List<Touch> targets=new ArrayList<>();
  final Env root=Env.Companion.root(this);
  final Budget budget=new Budget();
  record Touch(String type, double x, double y, double w, double h, Action action, Env env){
    public String toString(){return type+" "+x+","+y+" "+w+"x"+h+" params="+action.getParams();}
    boolean hit(double ax,double ay){return ax>=x && ax<x+w && ay>=y && ay<y+h;}
  }
  SurcoSmoke(Program prog,Value media){
    p=prog;
    int i=0;
    for(Global g:p.getGlobals())slot.put(g.getName(),i++);
    data.put(slot.get("m"),media);
    if(slot.containsKey("modes"))data.put(slot.get("modes"),parse("{\"saver\":false}"));
    for(int j=0;j<slot.size();j++){
      Global g=p.getGlobals().get(j);
      if(g instanceof Global.State s)data.put(j,budget.eval(s.getInit(),root));
      if(g instanceof Global.Asset asset)data.put(j,parse("\"asset:"+asset.getName()+"\""));
    }
  }
  public Value read(int i){
    if(data.containsKey(i))return data.get(i);
    Global g=p.getGlobals().get(i);
    if(g instanceof Global.Let l){
      Value v=l.getValue().invoke(root);
      data.put(i,v);
      return v;
    }
    return Null.INSTANCE;
  }
  public void write(int i,Value v){data.put(i,v);invalidate();}
  void invalidate(){data.keySet().removeIf(i -> p.getGlobals().get(i) instanceof Global.Let);}
  public Integer theme(String name){return switch(name){case "background" -> 0xff14151d; case "foreground" -> 0xffe6e6e6; default -> themeAccent;};}
  public double time(){return now;}
  public Value tile(String name){return name.equals("tileWidth") || name.equals("tileHeight")?num(tileSide):Null.INSTANCE;}
  public Budget getBudget(){return budget;}
  public void report(String s){throw new AssertionError("Runtime: "+s);}
  public void act(String name,List<? extends Value> args){calls.add(name+args.stream().map(SurcoSmoke::text).toList());}
  void render(){
    targets.clear(); indicator=false; star=false; copy.clear();
    images.clear(); uniforms.clear(); stamps.clear();
    invalidate();
    // Keep one default OWL budget across globals and the entire node tree.
    budget.run(()->{
      for(Integer i:slot.values())read(i);
      visit(p.getRoot(),root,0,0);
      return null;
    });
  }
  double val(Map<String,Value> map,String key,double def){return map.containsKey(key)?n(map.get(key)):def;}
  void visit(List<WNode> list,Env env,double ox,double oy){
    if(list==null)return;
    for(WNode node:list){
      if(node instanceof WNode.Element elem){
        Map<String, Value> props=new HashMap<>();
        elem.getProps().forEach((k,v)->props.put(k,budget.eval(v,env)));
        if(elem.getKind().equals("Text"))copy.add(text(props.get("text")));
        if(elem.getKind().equals("Image"))images.add(props.get("src"));
        if(elem.getKind().equals("Shader")){
          Obj bindings=(Obj)props.get("uniforms");
          uniforms.add(bindings.getFields().get("cover"));
        }
        double x=ox,y=oy;
        if(props.get("offset") instanceof Lst off){x+=n(off.getItems().get(0)); y+=n(off.getItems().get(1));}
        double size=val(props,"size",0), w=val(props,"width",size), h=val(props,"height",size);
        for(var entry:elem.getHandlers().entrySet())
          targets.add(new Touch(entry.getKey(),x,y,w,h,entry.getValue(),env));
        visit(elem.getChildren(),env,x,y);
      } else if(node instanceof WNode.Draw d){
        var args=d.getArgs().stream().map(arg->budget.eval(arg,env)).toList();
        if(d.getOp().equals("circle")){
          if(n(args.get(0))==129. && n(args.get(1))==322.5)indicator=true;
          if(n(args.get(0))==165. && n(args.get(1))==324.)star=true;
        }
        if(d.getOp().equals("text")){
          copy.add(text(args.get(0)));
          if(n(args.get(1))==116 && n(args.get(2))==96)stamps.add(text(args.get(0)));
        }
        for(var arg:d.getNamed().entrySet()) {
          Value v=budget.eval(arg.getValue(),env);
          if(v==Null.INSTANCE)throw new AssertionError("Null canvas property "+arg.getKey()+" on "+d.getOp());
          if(Set.of("color","fill","stroke").contains(arg.getKey()) && !(v instanceof Col || v instanceof Gradient))
            throw new AssertionError("Bad color "+v+" at "+d.getOp());
        }
        visit(d.getChildren(),env,ox,oy);
      } else if(node instanceof WNode.If cond)visit(budget.eval(cond.getCond(),env).getTruthy()?cond.getThen():cond.getOrElse(),env,ox,oy);
      else if(node instanceof WNode.Lets lets)visit(lets.getChildren(),env.lets(lets.getValues()),ox,oy);
      else if(node instanceof WNode.For loop){
        List<Value> items=((Lst)budget.eval(loop.getList(),env)).getItems();
        int i=0;
        for(Value item:items)visit(loop.getBody(),env.child(item,num(i++)),ox,oy);
      } else throw new AssertionError("Unsupported node "+node);
    }
  }
  Value get(String key){return slot.containsKey(key)?budget.run(()->read(slot.get(key))):null;}
  void run(Action a,Env env,Map<String,Value> parameters){
    List<Value> args=a.getParams().stream().map(k->parameters.getOrDefault(k,num(0))).toList();
    budget.run(()->a.getRun().invoke(env,args));
  }
  String touch(Touch t,double x,double y){
    calls.clear();
    run(t.action,t.env,Map.of("x",num(x),"y",num(y),"width",num(t.w),"height",num(t.h)));
    return calls.toString();
  }
  String at(double x,double y){return at("onTap",x,y);}
  String at(String type,double x,double y){
    render();
    List<Touch> hits=targets.stream().filter(t->type.equals(t.type) && t.hit(x,y)).toList();
    if(hits.size()!=1)throw new AssertionError("At "+x+","+y+" found "+hits);
    Touch t=hits.get(0);
    return touch(t,x-t.x,y-t.y);
  }
  void frames(int count){
    frames(count,30);
  }
  void frames(int count,int fps){
    var args=Map.of("dt",num(1./fps));
    for(int i=0;i<count;i++){
      now+=1./fps;
      for(Trigger t:p.getTriggers())if(t.getKind()==TriggerKind.FRAME)run(t.getAction(),root,args);
    }
  }
  void publish(Value media){
    var triggers=p.getTriggers().stream().filter(t->t.getKind()==TriggerKind.ON).toList();
    var before=triggers.stream().map(t->budget.eval(t.getExpr(),root)).toList();
    write(slot.get("m"),media);
    for(int i=0;i<triggers.size();i++){
      var t=triggers.get(i);
      var old=before.get(i);
      var value=budget.eval(t.getExpr(),root);
      if(!Objects.equals(old,value))run(t.getAction(),root,Map.of("old",old,"value",value));
    }
    render();
  }
  static Value song(String title,String art,boolean playing){
    var fields=new HashMap<>(((Obj)session("")).getFields());
    fields.put("title",parse("\""+title+"\""));
    fields.put("playing",parse(Boolean.toString(playing)));
    if(art==null)fields.remove("art"); else fields.put("art",parse("\""+art+"\""));
    return new Obj(fields);
  }
  static Value session(String actions){return parse("{\"package\":\"com.spotify.music\",\"available\":true,\"title\":\"Track A\",\"artist\":\"Someone\",\"playing\":true,\"position\":95,\"duration\":240,\"canSeek\":true,\"art\":\"cover\", \"actions\":["+actions+"]}");}
  static String action(String id,String title){return "{\"id\":\""+id+"\",\"title\":\""+title+"\"}";}
  static void inspect(Program p){
    SurcoSmoke s=new SurcoSmoke(p,session(action("alpha","Desactivar aleatorio")+","+action("beta","Smart Shuffle")));
    s.render();
    for(String key:s.slot.keySet())if(!(p.getGlobals().get(s.slot.get(key)) instanceof Global.Asset))
      System.out.println(key+" = "+show(s.get(key)));
    for(Touch target:s.targets)System.out.println(target+" => "+s.touch(target,target.w/2,target.h/2));
    for(Trigger t:p.getTriggers())System.out.println("trigger: "+t.getKind()+" "+t.getAction().getParams());
    s.frames(60);
    System.out.println("speed="+show(s.get("speed"))+" arm="+show(s.get("arm"))+" angle="+show(s.get("angle")));
  }

  static int tests;
  static void eq(Object expected,Object actual,String context){
    if(!Objects.equals(expected,actual))throw new AssertionError(context+": expected "+expected+" got "+actual);
    tests++;
  }
  void check(String key,Object want){
    var value=get(key);
    Object actual=want instanceof String?text(value):want instanceof Boolean?value.getTruthy():n(value);
    eq(want,actual,key);
  }
  void media(String expected){
    var found=calls.stream().filter(s->s.startsWith("media")||s.startsWith("androidApp")).toList();
    eq(expected.isEmpty()?List.of():List.of(expected),found,"command");
  }
  void disc(boolean present,String sleeve,String stamp,String shader){
    render();
    check("physical",present);
    check("albumMode",shader!=null);
    eq(shader==null?List.of():List.of(shader),uniforms.stream().map(SurcoSmoke::text).toList(),"cover uniform");
    eq(present,images.contains(get("vinyl")),"vinyl layer");
    var artwork=images.stream().map(SurcoSmoke::text).filter(x->!x.startsWith("asset:")).toList();
    eq(sleeve==null?List.of():List.of(sleeve),artwork,"cover image");
    eq(stamp==null?List.of():List.of(stamp),stamps,"printed title");
  }
  void settled(boolean playing){
    check("phase",0.); check("pending",0.); check("reverseLabel","");
    check("travel",0.); check("heightFactor",0.);
    check("speed",playing?200.:0.); check("arm",playing?1.:0.);
    check("moving",playing);
  }
  static void manualChange(Program p,boolean next,boolean playing,int fps){
    var s=new SurcoSmoke(p,song("Track A","coverA",playing));
    String command=next?"media[next]":"media[previous]";
    int lift=(int)Math.ceil(0.76*fps);
    s.frames(fps,fps);
    s.settled(playing);
    s.at(next?318:201,333);
    s.check("phase",1.); s.check("pending",next?1.:-1.);
    s.frames(lift-1,fps);
    s.media(""); s.check("arm",0.); s.check("speed",0.); s.check("heightFactor",1.);
    s.disc(true,"coverA",null,"coverA");
    eq(true,n(s.get(next?"discX":"discY")) < -235,"exit direction");
    s.frames(1,fps);
    s.media(command); s.check("phase",2.); s.check("angle",0.);
    s.disc(false,null,null,"coverA");
    s.frames(fps/3,fps);
    s.check("phase",2.); s.media(command);
    s.publish(song("Track B","coverB",playing));
    s.check("pending",0.); s.check("phase",2.);
    s.disc(false,null,null,"coverB");
    s.frames((int)Math.ceil(.10*fps),fps);
    s.check("phase",3.); s.check("arm",0.);
    s.disc(true,"coverB",null,"coverB");
    eq(true,n(s.get(next?"discY":"discX")) < -235,"entry direction");
    s.frames(2*fps,fps);
    s.settled(playing); s.media(command);
    s.disc(true,"coverB",null,"coverB");
  }
  static void changes(Program p){
    for(int fps:new int[]{12,30})for(boolean playing:new boolean[]{true,false}){
      manualChange(p,true,playing,fps);
      manualChange(p,false,playing,fps);
    }
    var s=new SurcoSmoke(p,session(""));
    s.frames(45);
    s.publish(song("Track B","coverB",true));
    s.check("phase",1.); s.check("reverseLabel","Track A");
    s.disc(true,null,"Track A","coverB");
    // A second metadata change while leaving must keep the original label.
    s.frames(11);
    s.publish(song("Track C","coverC",true));
    s.disc(true,null,"Track A","coverC");
    s.frames(12);
    s.check("phase",2.); s.disc(false,null,null,"coverC");
    s.frames(9); s.check("phase",3.); s.disc(true,"coverC",null,"coverC");
    double x=n(s.get("discX")),y=n(s.get("discY"));
    s.publish(song("Track D","coverD",true));
    s.check("phase",1.); s.disc(true,null,"Track C","coverD");
    eq(true,Math.abs(n(s.get("discX"))-x)<1e-6 && Math.abs(n(s.get("discY"))-y)<1e-6,"mid-entry reversal continuity");
    s.frames(90); s.settled(true); s.media(""); s.disc(true,"coverD",null,"coverD");
    // Cover changes alone do not trigger a skip or a second disc swap.
    s.publish(song("Track D","replacement",true)); s.settled(true); s.disc(true,"replacement",null,"replacement");
    s.publish(song("Track E",null,false));
    s.frames(23+9); s.check("phase",2.); s.disc(false,null,null,null);
    s.frames(3); s.check("phase",3.); s.disc(true,null,"Track E",null);
    s.frames(60); s.settled(false); s.media("");
    s.publish(song("Track E","late",false)); s.settled(false); s.disc(true,"late",null,"late");
    s.publish(Null.INSTANCE); s.settled(false); s.disc(true,null,"SURCO",null);
    s.publish(song("ABCDEFGHIJKLMNOPQRSTUV",null,false));
    s.settled(false); s.disc(true,null,"ABCDEFGHIJKLMNOPQR…",null);
    // "|" is legal in titles. Changing only the album must still switch discs.
    s.publish(song("A | B","same",false)); s.frames(70);
    var fields=new HashMap<>(((Obj)s.get("m")).getFields());
    fields.put("album",parse("\"Other release\""));
    s.publish(new Obj(fields));
    s.check("phase",1.); s.check("reverseLabel","A | B");
    s.disc(true,null,"A | B","same");
    s.frames(70); s.settled(false); s.media("");
    System.out.println("PASS external track events, reverse label, missing and late artwork, paused tracks, 12/30 fps");
  }
  static void interrupted(Program p){
    var s=new SurcoSmoke(p,session(""));
    s.at(318,333); s.frames(8); s.at(201,333);
    s.check("pending",-1.); s.frames(15); s.media("media[previous]");
    // No metadata update (e.g. previous restarts this track). Resume once.
    s.frames(24); s.check("phase",2.);
    s.frames(1); s.check("phase",3.); s.check("pending",0.);
    s.frames(60); s.settled(true); s.media("media[previous]");
    s.at(318,333); s.frames(23); s.media("media[next]");
    s.at(201,333); s.media("media[previous]");
    s.publish(song("Latest","new",true));
    s.frames(70); s.settled(true); s.disc(true,"new",null,"new"); s.media("media[previous]");
    // Cancel delayed commands on a different track, lost session or stale clock.
    s.at(318,333); s.frames(6); s.publish(song("Auto","auto",true));
    s.frames(90); s.settled(true); s.media("");
    s.at(318,333); s.frames(6); s.publish(Null.INSTANCE);
    s.frames(90); s.settled(false); s.media("");
    s.publish(session("")); s.at(201,333); s.now+=3;
    s.frames(90); s.settled(true); s.media("");
    s.publish(parse("{\"available\":true,\"package\":\"com.spotify.music\"}"));
    s.at(201,333); s.media("media[previous]");
    s.at(318,333); s.media("media[next]");
    System.out.println("PASS delayed next/previous, rapid taps, session loss, stale command, missing metadata");
  }
  void gesture(String name,double x,double y,Map<String,Value> params){
    render();
    var hits=targets.stream().filter(t->t.type.equals(name)&&t.hit(x,y)).toList();
    eq(1,hits.size(),"gesture target "+name);
    calls.clear();
    run(hits.get(0).action,hits.get(0).env,params);
    render();
  }
  void swipe(double lift,double velocity,String command){
    at("onPress",144,333);
    gesture("onDrag",144,333,Map.of("dy",num(-lift/2)));
    gesture("onDrag",144,333,Map.of("dy",num(-lift/2)));
    check("lift",Math.max(0,lift));
    if(lift>0)check("info",text(((Obj)get("str")).getFields().get("smart")));
    media("");
    gesture("onDragEnd",144,333,Map.of("vy",num(velocity)));
    media(command);
    check("lift",0.);
  }
  static void scenario(Program p,String label,Value m,boolean linked,boolean mixed,boolean smart,String normal,String special){
    var s=new SurcoSmoke(p,m);
    s.render(); s.check("linked",linked); s.check("mixed",mixed); s.check("smartOn",smart);
    eq(mixed,s.indicator,label+" drawn mix dot"); eq(smart,s.star,label+" drawn star");
    eq(true,s.copy.contains(text(s.get("info"))),label+" secondary text");
    eq(true,s.copy.contains(text(s.get("title"))),label+" title");
    eq(true,s.copy.contains(text(s.get("currentLabel"))),label+" current time");
    s.at(144,333); s.media(normal);
    s.check("mixed",mixed); s.check("smartOn",smart);
    s.swipe(20,0,special); s.swipe(6,-240,special); s.swipe(4,-250,""); s.swipe(-18,120,"");
    s.check("mixed",mixed); s.check("smartOn",smart);
    s.frames(66);s.render();s.check("tip",0.);
    System.out.println("PASS "+label+" | tap="+normal+" up="+special+" mix="+mixed+" smart="+smart);
  }
  static void all(Program p){
    String normal=action("alpha","Toggle Shuffle"),smart=action("beta","Activar aleatorio inteligente");
    String a="media[action, alpha]",b="media[action, beta]",open="media[open]",app="androidApp[com.spotify.music]";
    scenario(p,"no actions",session(""),true,false,false,open,open);
    scenario(p,"normal only",session(normal),true,false,false,a,open);
    scenario(p,"smart only",session(smart),true,false,false,b,b);
    scenario(p,"both",session(normal+","+smart),true,false,false,a,b);
    scenario(p,"both reversed",session(smart+","+normal),true,false,false,a,b);
    scenario(p,"normal active",session(action("alpha","Desactivar aleatorio")+","+smart),true,true,false,a,b);
    scenario(p,"smart active",session(normal+","+action("beta","Turn off Smart Shuffle")),true,true,true,a,b);
    scenario(p,"id only",session(action("com.spotify.toggleShuffle","Other")+","+action("com.spotify.SMART_SHUFFLE","Other")),true,false,false,"media[action, com.spotify.toggleShuffle]","media[action, com.spotify.SMART_SHUFFLE]");
    scenario(p,"magic",session(action("beta","Quitar aleatorio mágico")),true,true,true,b,b);
    scenario(p,"unrelated",session(action("bookmark","Save")),true,false,false,open,open);
    scenario(p,"missing fields",parse("{\"available\":true,\"package\":\"com.spotify.music\"}"),true,false,false,open,open);
    scenario(p,"no session",Null.INSTANCE,false,false,false,app,app);
    scenario(p,"no permission",parse("{\"available\":false}"),false,false,false,open,open);
    scenario(p,"other package",parse("{\"available\":true,\"package\":\"other\",\"actions\":[{\"id\":\"shuffle\",\"title\":\"Disable Smart Shuffle\"}]}"),false,false,false,app,app);
    var s=new SurcoSmoke(p,session(normal+","+smart));
    for(String key:List.of("finish","remaining","fast"))eq(true,((Global.State)p.getGlobals().get(s.slot.get(key))).getPersist(),"persist "+key);
    s.check("finish",5.); s.check("remaining",false); s.disc(true,"cover",null,"cover");
    var names=((Lst)s.get("paintNames")).getItems(); eq(6,names.size(),"finish count");
    for(int i=0;i<6;i++){
      s.at(21+16.6*i,333); s.media(""); s.disc(true,"cover",null,i==5?"cover":null);
      s.check("finish",(double)i); s.check("detent",(double)i); s.check("info",text(names.get(i)));
      for(String key:List.of("ink","pilot","amber","sublight","printColor"))eq(true,s.get(key) instanceof Col,"palette "+key);
      s.frames(56); s.check("info","Someone");
    }
    for(double x:new double[]{-5,12,30,45,56.5,72,84,95,124}){
      double pos=Math.max(0.,Math.min(5.,(x-12)/16.6));
      s.gesture("onDrag",26,333,Map.of("x",num(x))); s.check("finger",pos); s.check("slide",pos); s.check("detent",(double)Math.round(pos));
      s.gesture("onDragEnd",26,333,Map.of()); s.check("finish",(double)Math.round(pos)); s.check("finger",-1.);
      s.check("info",text(names.get((int)Math.round(pos)))); s.media("");
    }
    System.out.println("PASS palette release + tap + clamping + dynamic labels "+names);
    s.check("currentLabel","1:35"); s.check("lengthLabel","4:00");
    s.at(290,280);s.media("");s.check("remaining",true); s.check("currentLabel","−2:25");
    s.at(290,280);s.check("remaining",false); s.check("currentLabel","1:35");
    s.at(179,302);s.media("media[seek, 120]");s.at(15,302);s.media("media[seek, 0]");s.at(344,302);s.media("media[seek, 240]");
    s.at(50,280);s.media(open);s.at(138,130);s.media("media[toggle]");
    s.at(255,333);s.media("media[toggle]");
    s.frames(65);s.check("speed",200.);s.check("arm",1.);s.check("moving",true);
    s.at(299,237);s.media("");s.frames(60);s.check("speed",270.);
    s.write(s.slot.get("m"),parse("{\"available\":true,\"package\":\"com.spotify.music\",\"title\":\"Track A\",\"artist\":\"Someone\",\"playing\":false,\"duration\":0}"));
    s.render();s.frames(60);s.render();s.check("speed",0.);s.check("arm",0.);s.check("moving",false);
    s.check("lengthLabel","–:––");s.at(179,302);s.media(open);
    for(int size:new int[]{240,280,320,360,430}){
      var z=new SurcoSmoke(p,session(normal+","+smart));
      z.tileSide=size;
      double k=size/360.;
      z.at(144*k,333*k); z.media(a);
      z.at("onPress",144*k,333*k);
      z.gesture("onDrag",144*k,333*k,Map.of("dy",num(-19*k))); eq(true,z.star,"star on drag");
      z.gesture("onDragEnd",144*k,333*k,Map.of("vy",num(0)));z.media(b); eq(false,z.star,"star cleared");
      z.at(179*k,302*k);z.media("media[seek, 120]");
      z.at(296*k,273*k);z.check("remaining",true);
      z.at(37.6*k,333*k);z.check("finish",1.);
      z.gesture("onDrag",37.6*k,335*k,Map.of("x",num(78.4*k)));
      z.gesture("onDragEnd",37.6*k,335*k,Map.of()); z.check("finish",4.);
      var color1=z.get("pilot");
      z.themeAccent=0xffe23496;z.render();eq(false,color1.equals(z.get("pilot")),"dynamic accent");
      z.write(z.slot.get("modes"),parse("{\"saver\":true}")); eq(12.,n(z.budget.eval(p.getFps(),z.root)),"saver fps");
    }
    changes(p);
    interrupted(p);
    System.out.println("PASS time display, seek, controls, 33/45, pause, unknown duration, 5 tile sizes and adaptive theme; checks="+tests);
  }

  public static void main(String[] args)throws Exception{
    String owl=Files.readString(Path.of(args[0]));
    Program p=Compiler.Companion.compile(owl,args.length>=3?args[2]:"es");
    System.out.println("OWL "+p.getLevel()+" "+p.getName()+" "+p.getWarnings());
    if(args.length>=2 && args[1].equals("inspect"))inspect(p); else all(p);
  }
}
