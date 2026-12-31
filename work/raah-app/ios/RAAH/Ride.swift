import SwiftUI
import UIKit
import WebKit

@main struct RaahApp: App {
    var body: some Scene {
        WindowGroup {
            RoadView().background(Color(red:0.047,green:0.118,blue:0.16).ignoresSafeArea())
                .statusBarHidden(true).persistentSystemOverlays(.hidden)
        }
    }
}

struct RoadView: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> RideController { RideController() }
    func updateUIViewController(_ controller: RideController, context: Context) {}
    static func dismantleUIViewController(_ c: RideController, coordinator: ()) { c.shutdown() }
}

final class RideController: UIViewController, WKScriptMessageHandler, WKNavigationDelegate {
    private let site = "https://raah-delhi-grand-tour.prem-pandit-7550.chatgpt.site"
    private let connection = URLSession(configuration: .ephemeral)
    private let progress = FileManager.default.urls(for: .applicationSupportDirectory, in:.userDomainMask)[0].appendingPathComponent("ride.json")
    private var web: WKWebView!
    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { .landscape }
    override var prefersStatusBarHidden: Bool { true }
    override func loadView() {
        let conf=WKWebViewConfiguration()
        conf.allowsInlineMediaPlayback=true
        conf.mediaTypesRequiringUserActionForPlayback=[]
        conf.userContentController.add(self, name: "raah")
        if let data=try? Data(contentsOf:progress) {
            let js="window.rideSaved=new TextDecoder().decode(Uint8Array.from(atob('\(data.base64EncodedString())'),x=>x.charCodeAt(0)));"
            conf.userContentController.addUserScript(WKUserScript(source:js,injectionTime:.atDocumentStart,forMainFrameOnly:true))
        }
        web=WKWebView(frame:.zero,configuration:conf)
        web.navigationDelegate=self
        web.scrollView.bounces=false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.isOpaque=false
        web.backgroundColor=UIColor(red:0.047,green:0.118,blue:0.16,alpha:1)
        view=web
        UIApplication.shared.isIdleTimerDisabled=true
        NotificationCenter.default.addObserver(self,selector:#selector(sleepRide),name:UIApplication.willResignActiveNotification,object:nil)
        NotificationCenter.default.addObserver(self,selector:#selector(wakeRide),name:UIApplication.didBecomeActiveNotification,object:nil)
        if let page=Bundle.main.url(forResource:"index",withExtension:"html",subdirectory:"Game") {
            web.loadFileURL(page,allowingReadAccessTo:page.deletingLastPathComponent())
        }
    }
    @objc private func sleepRide() { web.evaluateJavaScript("window.rideSleep && rideSleep()") }
    @objc private func wakeRide() { web.evaluateJavaScript("window.rideWake && rideWake()") }
    func shutdown() {
        NotificationCenter.default.removeObserver(self)
        web.configuration.userContentController.removeScriptMessageHandler(forName:"raah")
        connection.invalidateAndCancel()
        UIApplication.shared.isIdleTimerDisabled=false
    }
    func webView(_ webView:WKWebView,decidePolicyFor action:WKNavigationAction,decisionHandler:@escaping (WKNavigationActionPolicy)->Void){
        let allowed=action.request.url?.isFileURL == true && action.request.url?.lastPathComponent == "index.html"
        decisionHandler(allowed ? .allow : .cancel)
    }
    func webViewWebContentProcessDidTerminate(_ webView:WKWebView) { webView.reload() }
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, message.frameInfo.request.url?.isFileURL == true,
              let item=message.body as? [String:Any],let action=item["action"] as? String else {return}
        switch action {
        case "save":
            guard let value=item["data"] as? String,let bytes=value.data(using:.utf8),bytes.count<1048576 else {return}
            try? FileManager.default.createDirectory(at:progress.deletingLastPathComponent(),withIntermediateDirectories:true)
            try? bytes.write(to:progress,options:.atomic)
        case "share","copy":
            guard let code=item["code"] as? String,code.range(of:"^[A-HJ-NP-Z2-9]{6}$",options:.regularExpression) != nil else {return}
            let link=site+"/?join="+code
            if action=="copy" {
                UIPasteboard.general.string=link
                web.evaluateJavaScript("notify('Invite copied')")
            } else {
                let sheet=UIActivityViewController(activityItems:["RAAH • Join my ride! Room "+code,link],applicationActivities:nil)
                sheet.popoverPresentationController?.sourceView=view
                sheet.popoverPresentationController?.sourceRect=CGRect(x:view.bounds.midX,y:view.bounds.midY,width:1,height:1)
                present(sheet,animated:true)
            }
        case "room":
            guard let id=item["id"] as? Int,let packet=item["data"] as? [String:Any],
                let bytes=try? JSONSerialization.data(withJSONObject:packet),bytes.count<=4096,
                let endpoint=URL(string:site+"/room") else {return}
            var request=URLRequest(url:endpoint,cachePolicy:.reloadIgnoringLocalCacheData,timeoutInterval:10)
            request.httpMethod="POST"
            request.setValue("application/json",forHTTPHeaderField:"Content-Type")
            request.setValue(site,forHTTPHeaderField:"Origin")
            request.httpBody=bytes
            connection.dataTask(with:request) { [weak self] data, _, _ in
                let reply=(data.flatMap { try? JSONSerialization.jsonObject(with:$0) as? [String:Any] }) ?? ["error":"Check your connection"]
                DispatchQueue.main.async {
                    self?.web.callAsyncJavaScript("window.rideReply(id, response)",arguments:["id":id,"response":reply],in:nil,in:.page,completionHandler:{ _ in })
                }
            }.resume()
        default:break
        }
    }
}
