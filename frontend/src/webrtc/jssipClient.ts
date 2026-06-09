import JsSIP from "jssip";

let ua: any = null;
let session: any = null;

export function initJsSip(config: {
  uri: string;
  wsUri: string;
  password: string;
}) {
  if (ua) return ua;
  const socket = new (JsSIP as any).WebSocketInterface(config.wsUri);
  const uaConfig = {
    sockets: [socket],
    uri: config.uri,
    password: config.password,
    register: true,
    session_timers: false,
  };
  ua = new JsSIP.UA(uaConfig);

  ua.on("registered", () => console.log("JsSIP: registered"));
  ua.on("registrationFailed", (e: any) =>
    console.error("JsSIP: registrationFailed", e),
  );
  ua.on("disconnected", () => console.warn("JsSIP: disconnected"));

  ua.on("newRTCSession", (e: any) => {
    const s = e.session;
    session = s;
    console.log("JsSIP: newRTCSession", s.direction);
    s.on("ended", () => {
      session = null;
    });
    s.on("failed", () => {
      session = null;
    });
  });

  ua.start();
  return ua;
}

export function makeCall(target: string, remoteAudioEl: HTMLAudioElement) {
  if (!ua) throw new Error("UA not initialized");
  console.log("Initiating call to target:", target);

  const eventHandlers = {
    progress: () => console.log("call progress"),

    failed: (e: any) => {
      console.error("call failed", e);
    },

    ended: () => {
      console.log("call ended");
    },

    confirmed: () => {
      console.log("call confirmed");
    },
  };

  const options = {
    eventHandlers,

    mediaConstraints: {
      audio: true,
      video: false,
    },

    pcConfig: {
      iceServers: [],
    },
  };

  session = ua.call(target, options);

  const attachMedia = () => {
    const pc = session.connection || session._connection;

    if (!pc) {
      console.log("No PeerConnection yet");
      return;
    }

    console.log("PeerConnection found");

    pc.ontrack = (event: any) => {
      console.log("TRACK RECEIVED", event);

      if (event.streams?.[0]) {
        remoteAudioEl.srcObject = event.streams[0];

        remoteAudioEl
          .play()
          .then(() => console.log("Audio playback started"))
          .catch(console.error);
      }
    };

    pc.oniceconnectionstatechange = () => {
      console.log("ICE:", pc.iceConnectionState);
    };

    pc.onconnectionstatechange = () => {
      console.log("PC:", pc.connectionState);
    };

    pc.onicecandidate = (event: any) => {
      console.log("ICE Candidate:", event.candidate);
    };

    console.log("Local SDP", pc.localDescription?.sdp);

    console.log("Remote SDP", pc.remoteDescription?.sdp);
  };

  session.on("connecting", attachMedia);
  session.on("accepted", attachMedia);
  session.on("confirmed", attachMedia);

  return session;
}

// export function makeCall123(target: string, remoteAudioEl: HTMLAudioElement) {
//   if (!ua) throw new Error("UA not initialized");
//   const eventHandlers = {
//     progress: () => console.log("call progress"),
//     failed: (e: any) => console.error("call failed", e),
//     ended: () => console.log("call ended"),
//     confirmed: () => console.log("call confirmed"),
//   };

//   const options = {
//     eventHandlers,
//     mediaConstraints: { audio: true, video: false },
//     rtcOfferConstraints: { offerToReceiveAudio: 1 },
//   };

//   const sess = ua.call(target, options);

//   ua.on("newRTCSession", (e: any) => {
//     const s = e.session;
//     if (s === sess) {
//       s.on("peerconnection", (pcEvent: any) => {
//         const pc = pcEvent.peerconnection || pcEvent;
//         pc.addEventListener("track", (trackEvent: any) => {
//           if (trackEvent && trackEvent.streams && trackEvent.streams[0]) {
//             remoteAudioEl.srcObject = trackEvent.streams[0];
//             remoteAudioEl.play().catch(() => {});
//           }
//         });
//       });
//     }
//   });

//   return sess;
// }

export function hangup() {
  if (session) session.terminate();
}
