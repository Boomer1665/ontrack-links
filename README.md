# OnTrack recipe links

A single static page that turns a shared OnTrack recipe link into an "Open in OnTrack" button.

Links look like `https://boomer1665.github.io/ontrack-links/#r=<recipe>`. The recipe sits in the
URL fragment (after `#`), which browsers never send to the server, so GitHub never sees it. The
page only decodes it to show the name and a summary, then links to `ontrack://recipe?r=<recipe>`.
No analytics, cookies or third-party scripts.
