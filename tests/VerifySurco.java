import java.nio.file.*;
import java.util.zip.ZipFile;
import java.nio.charset.StandardCharsets;
import dev.omalauncher.widgets.market.Share;
class VerifySurco {
  public static void main(String[] argv) throws Exception {
    String page = Files.readString(Path.of(argv[0]));
    String owl = Files.readString(Path.of(argv[1]));
    int start = page.indexOf("S.widget=") + 9;
    String payload = page.substring(start,page.indexOf(";end",start));
    String decoded = Share.INSTANCE.decode(payload);
    if (!owl.equals(decoded)) throw new IllegalStateException("Decode failed");
    if(argv.length>2){
        try(ZipFile apk = new ZipFile(argv[2])){
            var zipEntry=apk.getEntry("assets/surco.owl1");
            String blob=new String(apk.getInputStream(zipEntry).readAllBytes(),StandardCharsets.US_ASCII);
            if(!payload.equals(blob) || Share.INSTANCE.pasteId(blob)!=null || !owl.equals(Share.INSTANCE.received(Share.INSTANCE.decode(blob))))
               throw new IllegalStateException("APK import differs from the local widget");
            System.out.println("Local APK verified using Oma Share.received");
        }
    }
    System.out.println("Android import via Share.decode matched "+decoded.length()+" characters. Encoded length "+payload.length());
  }
}
