package in.raah.grandtour;

import android.app.Activity;
import android.content.*;
import android.os.Build;
import android.os.Bundle;
import android.net.Uri;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.nio.charset.StandardCharsets;

public final class RideActivity extends Activity {
    private static final String ROOT = "https://raah-delhi-grand-tour.prem-pandit-7550.chatgpt.site/";
    private static final String LOCAL = ROOT + "_installed/";
    private WebView view;
    private int wantedHz;
    private boolean active;
    // Ask for a display-supported rate at the existing resolution. Android keeps the final say.
    private void applyRate(){
        Window w=getWindow();
        Display display=w.getDecorView().getDisplay();
        android.os.PowerManager power=(android.os.PowerManager)getSystemService(POWER_SERVICE);
        float choice=0f;
        if(active && wantedHz>0 && display!=null && (power==null || !power.isPowerSaveMode())){
            Display.Mode now=display.getMode();
            float top=0f;
            for(Display.Mode m:display.getSupportedModes()){
                if(m.getPhysicalWidth()!=now.getPhysicalWidth()||m.getPhysicalHeight()!=now.getPhysicalHeight())continue;
                float hz=m.getRefreshRate();
                top=Math.max(top,hz);
                if(hz<=wantedHz+0.5f)choice=Math.max(choice,hz);
            }
            // On a 60/120 Hz display, a 90 FPS cap may need the 120 Hz mode.
            if(wantedHz>60 && choice+0.5f<wantedHz && top>wantedHz)choice=top;
            if(Build.VERSION.SDK_INT>=34)choice=Math.min(top,wantedHz);
        }
        WindowManager.LayoutParams p=w.getAttributes();
        if(Math.abs(p.preferredRefreshRate-choice)>.05f){
            p.preferredRefreshRate=choice;
            w.setAttributes(p);
        }
    }

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        view = new WebView(this);
        view.setBackgroundColor(0xff0c1e29);
        setContentView(view);
        immersive();
        if(Build.VERSION.SDK_INT>=28) {
            view.setOnApplyWindowInsetsListener((v,i)->{
                DisplayCutout cut=i.getDisplayCutout();
                if(cut!=null) v.setPadding(cut.getSafeInsetLeft(),0,cut.getSafeInsetRight(),0);
                return v.onApplyWindowInsets(i);
            });
        }
        WebSettings settings=view.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setTextZoom(100);
        WebView.setWebContentsDebuggingEnabled(false);
        view.setWebChromeClient(new WebChromeClient());
        view.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView web,WebResourceRequest req) {
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView web,WebResourceRequest req) {
                String address=req.getUrl().toString();
                if(address.equals(ROOT+"room") && "POST".equals(req.getMethod())) return null;
                if(address.startsWith(LOCAL)) {
                    String name=address.substring(LOCAL.length());
                    if(name.matches("[A-Za-z0-9_-]+\\.(js|html)")){
                        try{
                            InputStream data=getAssets().open(name);
                            return new WebResourceResponse(name.endsWith(".js")?"text/javascript":"text/html","UTF-8",data);
                        }catch(IOException ignored){}
                    }
                }
                return new WebResourceResponse("text/plain","UTF-8",404,"Not found",null,
                    new ByteArrayInputStream("Unavailable".getBytes(StandardCharsets.UTF_8)));
            }
            @Override public boolean onRenderProcessGone(WebView web,RenderProcessGoneDetail detail){
                if(view==web) {
                    ((ViewGroup)web.getParent()).removeView(web); web.destroy(); view=null;
                    Toast.makeText(RideActivity.this,"Reopening RAAH",Toast.LENGTH_SHORT).show();
                    recreate();
                }
                return true;
            }
        });
        view.addJavascriptInterface(new InviteActions(),"RAAHAndroid");
        if(Build.VERSION.SDK_INT>=33)
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0,this::back);
        view.loadUrl(LOCAL+"index.html");
    }
    public final class InviteActions {
        @JavascriptInterface public void refresh(int fps){
            if(fps!=0&&fps!=30&&fps!=60&&fps!=90&&fps!=120)return;
            runOnUiThread(()->{if(view!=null){wantedHz=fps;applyRate();}});
        }
        @JavascriptInterface public void invite(String code,boolean copy) {
            if(code==null||!code.matches("[A-HJ-NP-Z2-9]{6}")) return;
            String link=ROOT+"?join="+code;
            runOnUiThread(()->{
                if(copy) {
                    ((ClipboardManager)getSystemService(CLIPBOARD_SERVICE))
                      .setPrimaryClip(ClipData.newPlainText("RAAH",link));
                    if(Build.VERSION.SDK_INT<33) Toast.makeText(RideActivity.this,"Invite copied",Toast.LENGTH_SHORT).show();
                }else{
                    Intent send=new Intent(Intent.ACTION_SEND).setType("text/plain")
                        .putExtra(Intent.EXTRA_TEXT,"RAAH • Join my ride! Room "+code+"\n"+link);
                    startActivity(Intent.createChooser(send,"Invite riders"));
                }
            });
        }
    }
    private void immersive(){
        if(Build.VERSION.SDK_INT>=30){
            WindowInsetsController c=getWindow().getInsetsController();
            if(c!=null){
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                c.hide(WindowInsets.Type.systemBars());
            }
        }else getWindow().getDecorView().setSystemUiVisibility(5894);
    }
    @Override public void onWindowFocusChanged(boolean hasFocus){
        super.onWindowFocusChanged(hasFocus);if(hasFocus){immersive();applyRate();}
    }
    private void back(){
        if(view==null){finish();return;}
        view.evaluateJavascript("window.rideBack ? rideBack() : false", result->{
            if(!"true".equals(result)) moveTaskToBack(true);
        });
    }
    @Override public void onBackPressed(){back();}
    @Override protected void onPause(){
        active=false;applyRate();
        if(view!=null){view.evaluateJavascript("window.rideSleep && rideSleep()",null);view.onPause();}
        super.onPause();
    }
    @Override protected void onResume(){
        super.onResume();
        active=true;applyRate();
        if(view!=null){view.onResume();view.evaluateJavascript("window.rideWake && rideWake()",null);}
    }
    @Override protected void onDestroy(){
        if(view!=null){
            view.removeJavascriptInterface("RAAHAndroid");
            if(view.getParent()!=null)((ViewGroup)view.getParent()).removeView(view);
            view.destroy();view=null;
        }
        super.onDestroy();
    }
}
