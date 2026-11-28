# Between Us FM

AquiraCraft Product 3 turns an “I Miss You” into a private late-night radio broadcast. A creator writes a memory, a detail they miss, and a dedication. They can add a station bulletin and a plan for the next time they meet. The recipient follows one receiver from sign-on to daybreak and can save a personalized station card as a PNG.

## Run locally

Use Node.js 20.11.1 and npm 10.2.4.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. **Listen to a demo** plays a complete example. **Create a broadcast** opens the studio. A creator can return to a draft on the same browser, preview the actual recipient journey, then generate and copy a link.

## Build and publish

```sh
npm run lint
npm run build
npm run preview
```

Publish the contents of `dist/` to a static host. The build uses relative asset paths and supports a domain root or a project subdirectory. Create share links from the published address so recipients can reach the site. The demo is available at `#demo` and the studio at `#studio`.

## How delivery works

Each broadcast receives a station ID and frequency. The `#fm=1.` URL fragment carries its gzip-compressed, Base64url-encoded UTF-8 content. Opening the link reconstructs the gift independently of the creator’s browser. Editing a draft and generating another link creates a new broadcast. Anyone with a complete link can read its contents.

The landscape, receiver, downloadable card, and optional Web Audio score are rendered in the browser. Fonts ship with the site. The tuner supports touch, mouse, keyboard, and automatic seeking. Recipients can read every passage with sound off and use their device’s reduced-motion preference.
