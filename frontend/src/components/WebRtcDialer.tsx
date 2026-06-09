import React, { useEffect, useRef, useState } from "react";
import CallIcon from "@mui/icons-material/Call";
import CallEndIcon from "@mui/icons-material/CallEnd";
import WifiTetheringIcon from "@mui/icons-material/WifiTethering";
import {
  Box,
  Button,
  Chip,
  Grid,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { initJsSip, makeCall, hangup } from "../webrtc/jssipClient";

export default function WebRtcDialer() {
  const ASTERISK_HOST = "13.204.61.254";
  const [registered, setRegistered] = useState(false);
  const defaultWs = "ws://13.204.61.254:8088/ws";
  const [wsUri, setWsUri] = useState<string>(defaultWs);
  const [user, setUser] = useState("2001");
  const [password, setPassword] = useState("Password2001");
  const [target, setTarget] = useState("");
  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    const initMic = async () => {
      try {
        localStreamRef.current = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });
      } catch (err) {
        console.error(err);
      }
    };

    initMic();
  }, []);

    const handleRegister = async () => {
 
    const uri = `sip:${user}@${ASTERISK_HOST}`;
    const ua = initJsSip({ uri, wsUri, password });

    ua.on("registered", () => setRegistered(true));
    ua.on("registrationFailed", () => setRegistered(false));
    ua.on("disconnected", () => setRegistered(false));
  };

  const handleCall = () => {
    if (!remoteAudioRef.current) return;
    const targetSip = target.includes("@")
      ? target
      : `sip:${target}@${ASTERISK_HOST}`;
    makeCall(targetSip, remoteAudioRef.current);
  };

  const handleHangup = () => {
    hangup();
  };

  return (
    <Box sx={{ p: 3, display: "flex", justifyContent: "center" }}>
      <Paper
        elevation={5}
        sx={{ width: "100%", maxWidth: 760, p: 4, borderRadius: 3 }}
      >
        <Stack spacing={3}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            gap={2}
          >
            <Box>
              <Typography variant="h5" fontWeight={700} gutterBottom>
                WebRTC Softphone
              </Typography>
              <Typography color="text.secondary">
                Clean, browser-based SIP calling for your contact center.
              </Typography>
            </Box>
            <Chip
              icon={<WifiTetheringIcon />}
              label={registered ? "Registered" : "Not Registered"}
              color={registered ? "success" : "default"}
              variant={registered ? "filled" : "outlined"}
            />
          </Stack>

          <Paper
            variant="outlined"
            sx={{ p: 3, borderRadius: 3, bgcolor: "background.default" }}
          >
            <Typography variant="subtitle1" fontWeight={600} gutterBottom>
              SIP Account
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="WebSocket URI"
                  value={wsUri}
                  onChange={(e) => setWsUri(e.target.value)}
                  helperText="Your Asterisk SIP websocket endpoint"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="SIP User"
                  value={user}
                  onChange={(e) => setUser(e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="password"
                  label="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <Button variant="contained" fullWidth onClick={handleRegister}>
                  Register SIP Account
                </Button>
              </Grid>
            </Grid>
          </Paper>

          <Paper
            variant="outlined"
            sx={{ p: 3, borderRadius: 3, bgcolor: "background.default" }}
          >
            <Typography variant="subtitle1" fontWeight={600} gutterBottom>
              Dialer
            </Typography>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={8}>
                <TextField
                  fullWidth
                  label="Number to call"
                  placeholder="919876543210"
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <Stack direction="row" spacing={1}>
                  <Button
                    fullWidth
                    variant="contained"
                    disabled={!registered || !target}
                    startIcon={<CallIcon />}
                    onClick={handleCall}
                  >
                    Call
                  </Button>
                  <Button
                    fullWidth
                    variant="outlined"
                    color="error"
                    startIcon={<CallEndIcon />}
                    onClick={handleHangup}
                  >
                    Hangup
                  </Button>
                </Stack>
              </Grid>
              <Grid item xs={12}>
                <Typography color="text.secondary" variant="body2">
                  Remote audio stream will play automatically after the call
                  connects.
                </Typography>
              </Grid>
            </Grid>
          </Paper>

          <Paper
            variant="outlined"
            sx={{ p: 3, borderRadius: 3, bgcolor: "background.paper" }}
          >
            <Typography variant="subtitle1" fontWeight={600} gutterBottom>
              Status
            </Typography>
            <Typography variant="body2" sx={{ mb: 1 }}>
              {registered
                ? `Ready to call as ${user}`
                : "Press Register to connect your SIP account."}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              WebSocket: {wsUri}
            </Typography>
          </Paper>

          <Box
            sx={{
              borderRadius: 3,
              overflow: "hidden",
              border: 1,
              borderColor: "divider",
            }}
          >
            <audio
              ref={remoteAudioRef}
              autoPlay
              playsInline
              style={{ width: "100%" }}
            />
          </Box>
        </Stack>
      </Paper>
    </Box>
  );
}
