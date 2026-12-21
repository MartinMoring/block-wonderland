package studio.acorn.blocks;
import android.webkit.*;
public class Main extends android.app.Activity {
 public void onCreate(android.os.Bundle b){
 super.onCreate(b);
 WebView w=new WebView(this); w.setWebChromeClient(new WebChromeClient());
 w.getSettings().setJavaScriptEnabled(true);
 w.getSettings().setDomStorageEnabled(true);
 w.getSettings().setAllowFileAccess(true);
 setContentView(w);
 w.loadUrl("file:///android_asset/index.html");
 }
 public void onWindowFocusChanged(boolean f){super.onWindowFocusChanged(f);if(f)getWindow().getDecorView().setSystemUiVisibility(5894);}
}

