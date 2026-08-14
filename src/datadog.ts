import { datadogRum } from "@datadog/browser-rum";
import { reactPlugin } from "@datadog/browser-rum-react";

export function initDatadogRum() {
  datadogRum.init({
    applicationId: "089eb5b9-97f6-46c0-a542-f558568e614c",
    clientToken: "pubd52ee0cb69584d5fe5b9bd43f45bd61c",
    site: "ap1.datadoghq.com",
    service: "datadog-rum-test",
    env: "dev",
    version: "1.0.0",
    sessionSampleRate: 100, // capture 100% of sessions
    sessionReplaySampleRate: 20, // capture 20% of sessions with replay
    trackResources: true, // Enable Resource tracking
    trackUserInteractions: true, // Enable Action tracking
    trackLongTasks: true, // Enable Long Tasks tracking
    // router: true lets the React plugin create a new RUM view every time the
    // route changes (only works with the createBrowserRouter re-export below).
    plugins: [reactPlugin({ router: true })],
  });
}
