#import <React/RCTBridgeModule.h>

/**
 * Exposes Info.plist BRAND_ID to JS as a synchronous NativeModule constant.
 * Native build / xcconfig is the source of truth for the active brand.
 */
@interface BrandConfig : NSObject <RCTBridgeModule>
@end

@implementation BrandConfig

RCT_EXPORT_MODULE();

+ (BOOL)requiresMainQueueSetup
{
  return NO;
}

- (NSDictionary *)constantsToExport
{
  NSString *brandId =
      [[NSBundle mainBundle] objectForInfoDictionaryKey:@"BRAND_ID"] ?: @"kliq";
  return @{@"brandId" : brandId};
}

@end
