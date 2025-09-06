import 'package:flutter/material.dart';
import 'package:flutter_inappwebview/flutter_inappwebview.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // Optional: aktifkan debugging WebView di Android
  await InAppWebViewController.setWebContentsDebuggingEnabled(true);

  runApp(MaterialApp(
    debugShowCheckedModeBanner: false,
    home: FribAIWebView(),
  ));
}

class FribAIWebView extends StatefulWidget {
  @override
  State<FribAIWebView> createState() => _FribAIWebViewState();
}

class _FribAIWebViewState extends State<FribAIWebView> {
  late InAppWebViewController webViewController;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: InAppWebView(
          initialUrlRequest: URLRequest(
            url: WebUri("https://fribai.netlify.app"),
          ),
          initialSettings: InAppWebViewSettings(
            mediaPlaybackRequiresUserGesture: false,
            allowsInlineMediaPlayback: true,
            useHybridComposition: true,
          ),
          onWebViewCreated: (controller) {
            webViewController = controller;
          },
          androidOnPermissionRequest: (controller, origin, resources) async {
            return PermissionRequestResponse(
              resources: resources,
              action: PermissionRequestResponseAction.GRANT,
            );
          },
        ),
      ),
    );
  }
}
