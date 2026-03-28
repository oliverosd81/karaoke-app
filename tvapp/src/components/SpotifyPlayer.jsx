import React, { useRef, useEffect } from 'react'
import { View, StyleSheet } from 'react-native'
import { WebView } from 'react-native-webview'

const getPlayerHTML = (token) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <script src="https://sdk.scdn.co/spotify-player.js"></script>
</head>
<body>
<script>
  window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'LOG', msg: 'HTML cargado' }));

  window.onSpotifyWebPlaybackSDKReady = () => {
    window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'LOG', msg: 'SDK listo' }));

    const player = new Spotify.Player({
      name: 'Karaoke onFire',
      getOAuthToken: cb => {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'LOG', msg: 'getOAuthToken llamado' }));
        cb('${token}');
      },
      volume: 0.8
    });

    player.addListener('ready', ({ device_id }) => {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'READY', device_id }));
    });

    player.addListener('not_ready', ({ device_id }) => {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'LOG', msg: 'Not ready: ' + device_id }));
    });

    player.addListener('initialization_error', ({ message }) => {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'LOG', msg: 'Init error: ' + message }));
    });

    player.addListener('authentication_error', ({ message }) => {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'LOG', msg: 'Auth error: ' + message }));
    });

    player.addListener('account_error', ({ message }) => {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'LOG', msg: 'Account error: ' + message }));
    });

    player.addListener('player_state_changed', (state) => {
      if (!state) return;
      window.ReactNativeWebView.postMessage(JSON.stringify({
        type: 'STATE_CHANGED',
        state: {
          paused: state.paused,
          position: state.position,
          duration: state.duration,
          track: state.track_window?.current_track ? {
            id: state.track_window.current_track.id,
            name: state.track_window.current_track.name,
            artists: state.track_window.current_track.artists.map(a => a.name).join(', '),
            album: state.track_window.current_track.album.name,
            image: state.track_window.current_track.album.images[0]?.url,
            duration_ms: state.track_window.current_track.duration_ms,
          } : null
        }
      }));
    });

    const result = player.connect();
    result.then(success => {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'LOG', msg: 'Connect result: ' + success }));
    });

    window._spotifyPlayer = player;
  };

  window.pause = () => window._spotifyPlayer?.pause();
  window.resume = () => window._spotifyPlayer?.resume();
  window.nextTrack = () => window._spotifyPlayer?.nextTrack();
  window.previousTrack = () => window._spotifyPlayer?.previousTrack();
  window.setVolume = (v) => window._spotifyPlayer?.setVolume(v);
</script>
</body>
</html>
`

export default function SpotifyPlayer({ token, onReady, onStateChanged }) {
  const webViewRef = useRef(null)

  const handleMessage = (event) => {
    try {
      const data = JSON.parse(event.nativeEvent.data)
      if (data.type === 'READY') {
        console.log('✅ Player listo, device_id:', data.device_id)
        onReady?.(data.device_id)
      } else if (data.type === 'STATE_CHANGED') {
        onStateChanged?.(data.state)
      } else if (data.type === 'LOG') {
        console.log('🎵 WebView:', data.msg)
      }
    } catch (e) {
      console.log('Error parsing message:', e)
    }
  }

  const sendCommand = (command) => {
    webViewRef.current?.injectJavaScript(`${command}; true;`)
  }

  return (
    <View style={styles.hidden}>
      <WebView
        ref={webViewRef}
        source={{ html: getPlayerHTML(token) }}
        onMessage={handleMessage}
        mediaPlaybackRequiresUserAction={false}
        allowsInlineMediaPlayback={true}
        javaScriptEnabled={true}
        originWhitelist={['*']}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  hidden: {
    width: 1,
    height: 1,
    position: 'absolute',
    opacity: 0,
  },
})