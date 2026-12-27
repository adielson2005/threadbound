// Quem Lembra de Nara? no iPhone e no iPad. O jogo é uma página web (three.js, módulos ES): os arquivos saem de um
// endereço próprio do aplicativo (jogo://nara), lidos de dentro dele. Nada vem da internet.
#import <UIKit/UIKit.h>
#import <WebKit/WebKit.h>
#import <AVFoundation/AVFoundation.h>

@interface Arquivos : NSObject <WKURLSchemeHandler>
@end
@implementation Arquivos
- (void)webView:(WKWebView *)w startURLSchemeTask:(id<WKURLSchemeTask>)t {
  NSURL *u = t.request.URL; NSString *raiz = [NSBundle.mainBundle.resourcePath stringByAppendingPathComponent:@"www"], *f = [raiz stringByAppendingPathComponent:u.path].stringByStandardizingPath;
  NSData *d = [f hasPrefix:[raiz stringByAppendingString:@"/"]] ? [NSData dataWithContentsOfFile:f options:NSDataReadingMappedIfSafe error:nil] : nil;
  NSDictionary *tipos = @{@"html": @"text/html; charset=utf-8", @"js": @"text/javascript; charset=utf-8", @"css": @"text/css; charset=utf-8", @"json": @"application/json", @"wasm": @"application/wasm", @"ktx2": @"image/ktx2", @"webp": @"image/webp", @"png": @"image/png", @"mp4": @"video/mp4", @"woff2": @"font/woff2"};
  NSMutableDictionary *c = [@{@"Content-Type": tipos[f.pathExtension.lowercaseString] ?: @"application/octet-stream", @"Cache-Control": @"no-cache", @"Accept-Ranges": @"bytes"} mutableCopy];
  NSInteger estado = d ? 200 : 404; if (!d) { d = [@"Não achei" dataUsingEncoding:NSUTF8StringEncoding]; c[@"Content-Type"] = @"text/plain; charset=utf-8"; }
  // o vídeo pede pedaços do arquivo
  NSString *r = [t.request valueForHTTPHeaderField:@"Range"]; long long n = d.length, de = 0, ate = n - 1;
  if (estado == 200 && [r hasPrefix:@"bytes="]) {
    NSArray<NSString *> *p = [[r substringFromIndex:6] componentsSeparatedByString:@"-"];
    if (p.count == 2 && (p[0].length || p[1].length)) {
      if (p[0].length) { de = p[0].longLongValue; if (p[1].length) ate = MIN(ate, p[1].longLongValue); } else de = MAX(0, n - p[1].longLongValue);
      if (de <= ate) { estado = 206; c[@"Content-Range"] = [NSString stringWithFormat:@"bytes %lld-%lld/%lld", de, ate, n]; d = [d subdataWithRange:NSMakeRange((NSUInteger)de, (NSUInteger)(ate - de + 1))]; }
    }
  }
  c[@"Content-Length"] = [NSString stringWithFormat:@"%lu", (unsigned long)d.length];
  [t didReceiveResponse:[[NSHTTPURLResponse alloc] initWithURL:u statusCode:estado HTTPVersion:@"HTTP/1.1" headerFields:c]]; [t didReceiveData:d]; [t didFinish];
}
- (void)webView:(WKWebView *)w stopURLSchemeTask:(id<WKURLSchemeTask>)t { }
@end

@interface Tela : UIViewController <WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler>
@property (nonatomic) WKWebView *web;
@end
@implementation Tela
- (BOOL)prefersStatusBarHidden { return YES; }
- (BOOL)prefersHomeIndicatorAutoHidden { return NO; }
- (UIRectEdge)preferredScreenEdgesDeferringSystemGestures { return UIRectEdgeAll; } // um dedo na borda é do jogo, não do sistema
- (UIInterfaceOrientationMask)supportedInterfaceOrientations { return UIInterfaceOrientationMaskLandscape; }
- (void)abrir { [self.web loadRequest:[NSURLRequest requestWithURL:[NSURL URLWithString:@"jogo://nara/novo/index.html"]]]; }
- (void)viewDidLoad {
  [super viewDidLoad]; self.view.backgroundColor = UIColor.blackColor;
  WKWebViewConfiguration *c = [WKWebViewConfiguration new]; [c setURLSchemeHandler:[Arquivos new] forURLScheme:@"jogo"];
  c.allowsInlineMediaPlayback = YES; c.mediaTypesRequiringUserActionForPlayback = WKAudiovisualMediaTypeNone;
  // foto do modo foto vai para Fotos; o iPhone não deixa um aplicativo se fechar sozinho, então o botão Sair some
  NSString *js = @"window.Aparelho={foto:b=>{webkit.messageHandlers.foto.postMessage(b);return true}};document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='[data-x=\"sair\"]{display:none!important}*{-webkit-touch-callout:none}';document.head.append(s)});";
  [c.userContentController addUserScript:[[WKUserScript alloc] initWithSource:js injectionTime:WKUserScriptInjectionTimeAtDocumentStart forMainFrameOnly:YES]]; [c.userContentController addScriptMessageHandler:self name:@"foto"];
  WKWebView *w = self.web = [[WKWebView alloc] initWithFrame:self.view.bounds configuration:c]; w.autoresizingMask = UIViewAutoresizingFlexibleWidth | UIViewAutoresizingFlexibleHeight;
  w.opaque = NO; w.backgroundColor = UIColor.blackColor; w.scrollView.backgroundColor = UIColor.blackColor; w.scrollView.scrollEnabled = NO; w.scrollView.bounces = NO; w.scrollView.contentInsetAdjustmentBehavior = UIScrollViewContentInsetAdjustmentNever;
  w.allowsLinkPreview = NO; w.navigationDelegate = self; w.UIDelegate = self; [self.view addSubview:w]; [self abrir];
}
- (void)userContentController:(WKUserContentController *)u didReceiveScriptMessage:(WKScriptMessage *)m {
  if (![m.body isKindOfClass:NSString.class]) return; NSData *d = [[NSData alloc] initWithBase64EncodedString:m.body options:NSDataBase64DecodingIgnoreUnknownCharacters]; UIImage *i = d ? [UIImage imageWithData:d] : nil; if (i) UIImageWriteToSavedPhotosAlbum(i, nil, nil, nil);
}
// links de fora (as redes do estúdio) abrem no Safari ou no aplicativo da rede
- (void)fora:(NSURL *)u { if ([u.scheme isEqualToString:@"https"]) [UIApplication.sharedApplication openURL:u options:@{} completionHandler:nil]; }
- (void)webView:(WKWebView *)w decidePolicyForNavigationAction:(WKNavigationAction *)a decisionHandler:(void (^)(WKNavigationActionPolicy))ok {
  NSString *e = a.request.URL.scheme; if ([@[@"jogo", @"blob", @"about", @"data"] containsObject:e ?: @""]) return ok(WKNavigationActionPolicyAllow); [self fora:a.request.URL]; ok(WKNavigationActionPolicyCancel);
}
- (WKWebView *)webView:(WKWebView *)w createWebViewWithConfiguration:(WKWebViewConfiguration *)c forNavigationAction:(WKNavigationAction *)a windowFeatures:(WKWindowFeatures *)f { [self fora:a.request.URL]; return nil; }
- (void)webViewWebContentProcessDidTerminate:(WKWebView *)w { [self abrir]; } // faltou memória: volta ao menu, com o jogo salvo
#if TARGET_OS_SIMULATOR
// só no simulador: roda o teste passado em --teste e escreve o resultado em Documents
- (void)webView:(WKWebView *)w didFinishNavigation:(WKNavigation *)n {
  NSArray *a = NSProcessInfo.processInfo.arguments; NSUInteger i = [a indexOfObject:@"--teste"]; if (i == NSNotFound || i + 1 >= a.count) return;
  NSString *js = [NSString stringWithContentsOfFile:a[i + 1] encoding:NSUTF8StringEncoding error:nil];
  [w callAsyncJavaScript:js arguments:@{} inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:^(id r, NSError *e) {
    NSString *f = [NSSearchPathForDirectoriesInDomains(NSDocumentDirectory, NSUserDomainMask, YES).firstObject stringByAppendingPathComponent:@"resultado.json"]; [(r ? [r description] : e.description) writeToFile:f atomically:YES encoding:NSUTF8StringEncoding error:nil];
  }];
}
#endif
@end

@interface App : UIResponder <UIApplicationDelegate>
@property (nonatomic) UIWindow *window;
@end
@implementation App
- (BOOL)application:(UIApplication *)a didFinishLaunchingWithOptions:(NSDictionary *)o {
  [AVAudioSession.sharedInstance setCategory:AVAudioSessionCategoryAmbient error:nil]; a.idleTimerDisabled = YES; // respeita a chave de silencioso e não apaga a tela
  self.window = [[UIWindow alloc] initWithFrame:UIScreen.mainScreen.bounds]; self.window.rootViewController = [Tela new]; [self.window makeKeyAndVisible]; return YES;
}
@end
int main(int c, char *v[]) { @autoreleasepool { return UIApplicationMain(c, v, nil, NSStringFromClass(App.class)); } }
