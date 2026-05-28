/* eslint-disable */
import * as Router from 'expo-router';

export * from 'expo-router';

declare module 'expo-router' {
  export namespace ExpoRouter {
    export interface __routes<T extends string | object = string> {
      hrefInputParams: { pathname: Router.RelativePathString, params?: Router.UnknownInputParams } | { pathname: Router.ExternalPathString, params?: Router.UnknownInputParams } | { pathname: `/`; params?: Router.UnknownInputParams; } | { pathname: `/_sitemap`; params?: Router.UnknownInputParams; } | { pathname: `${'/(captain)'}/report` | `/report`; params?: Router.UnknownInputParams; } | { pathname: `${'/(coordinator)'}/fleet` | `/fleet`; params?: Router.UnknownInputParams; } | { pathname: `${'/(coordinator)'}/log` | `/log`; params?: Router.UnknownInputParams; } | { pathname: `${'/(coordinator)'}/map` | `/map`; params?: Router.UnknownInputParams; };
      hrefOutputParams: { pathname: Router.RelativePathString, params?: Router.UnknownOutputParams } | { pathname: Router.ExternalPathString, params?: Router.UnknownOutputParams } | { pathname: `/`; params?: Router.UnknownOutputParams; } | { pathname: `/_sitemap`; params?: Router.UnknownOutputParams; } | { pathname: `${'/(captain)'}/report` | `/report`; params?: Router.UnknownOutputParams; } | { pathname: `${'/(coordinator)'}/fleet` | `/fleet`; params?: Router.UnknownOutputParams; } | { pathname: `${'/(coordinator)'}/log` | `/log`; params?: Router.UnknownOutputParams; } | { pathname: `${'/(coordinator)'}/map` | `/map`; params?: Router.UnknownOutputParams; };
      href: Router.RelativePathString | Router.ExternalPathString | `/${`?${string}` | `#${string}` | ''}` | `/_sitemap${`?${string}` | `#${string}` | ''}` | `${'/(captain)'}/report${`?${string}` | `#${string}` | ''}` | `/report${`?${string}` | `#${string}` | ''}` | `${'/(coordinator)'}/fleet${`?${string}` | `#${string}` | ''}` | `/fleet${`?${string}` | `#${string}` | ''}` | `${'/(coordinator)'}/log${`?${string}` | `#${string}` | ''}` | `/log${`?${string}` | `#${string}` | ''}` | `${'/(coordinator)'}/map${`?${string}` | `#${string}` | ''}` | `/map${`?${string}` | `#${string}` | ''}` | { pathname: Router.RelativePathString, params?: Router.UnknownInputParams } | { pathname: Router.ExternalPathString, params?: Router.UnknownInputParams } | { pathname: `/`; params?: Router.UnknownInputParams; } | { pathname: `/_sitemap`; params?: Router.UnknownInputParams; } | { pathname: `${'/(captain)'}/report` | `/report`; params?: Router.UnknownInputParams; } | { pathname: `${'/(coordinator)'}/fleet` | `/fleet`; params?: Router.UnknownInputParams; } | { pathname: `${'/(coordinator)'}/log` | `/log`; params?: Router.UnknownInputParams; } | { pathname: `${'/(coordinator)'}/map` | `/map`; params?: Router.UnknownInputParams; };
    }
  }
}
