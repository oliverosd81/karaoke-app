/**
 * LoginScreen.jsx
 *
 * Pantalla de autenticación con Spotify via OAuth 2.0.
 * Flujo de login:
 *  1. El usuario pulsa "Conectar con Spotify" en el mando Fire TV.
 *  2. Se abre un WebView con la URL de autorización de Spotify.
 *  3. Spotify redirige a `mykaraokeapp://callback?code=XXXX` al completar el login.
 *  4. Se detecta la redirección, se extrae el `code` y se intercambia por un token
 *     llamando al backend via `exchangeCodeForToken`.
 *  5. Si el token es válido, se llama a `onLoginSuccess` para navegar a la app.
 *
 * Animaciones:
 *  - Glow pulsante del título (textShadowOpacity) — useNativeDriver: false
 *  - Glow pulsante del botón (opacity de capa decorativa) — useNativeDriver: false
 *  - Efecto spring en el botón al pulsarlo (scale) — useNativeDriver: true
 */

import React, { useState, useRef, useEffect } from 'react'
import { View, Text, TouchableOpacity, ActivityIndicator, Animated } from 'react-native'
import { WebView } from 'react-native-webview'
import { COLORS } from '../utils/constants'
import { getAuthUrl, exchangeCodeForToken } from '../services/spotify'
import NeonBackground from '../components/NeonBackground'
import { styles } from './LoginScreen.styles'

// JS inyectado en el WebView de Spotify para arreglar la navegación con el D-pad
// del mando de Fire TV: muchos botones de Spotify no tienen `tabindex`, lo que
// impide que el foco salte hasta ellos. Aquí los marcamos focusables, añadimos un
// outline rosa muy visible y enfocamos el primer input al cargar.
const TV_FOCUS_FIX_JS = `
(function() {
  function applyFocusFix() {
    document.querySelectorAll('button, a, input, select, textarea, [role="button"]').forEach(function (el) {
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
    });
    if (!document.getElementById('__tv_focus_style')) {
      var style = document.createElement('style');
      style.id = '__tv_focus_style';
      style.innerHTML = '*:focus, *:focus-visible { outline: 3px solid #ff7cf5 !important; outline-offset: 2px !important; box-shadow: 0 0 12px #ff7cf5 !important; }';
      document.head.appendChild(style);
    }
    var first = document.querySelector('input[type=email], input[type=text], input[name=username]');
    if (first && document.activeElement === document.body) first.focus();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyFocusFix);
  } else {
    applyFocusFix();
  }
  // Spotify reescribe el DOM tras el primer render — reaplicar
  setTimeout(applyFocusFix, 800);
  setTimeout(applyFocusFix, 2500);
})();
true;
`

// ── COMPONENTE PRINCIPAL ──────────────────────────────────────────────────────

/**
 * LoginScreen
 *
 * @param {function} onLoginSuccess - Callback que se invoca cuando el token de Spotify
 *   se obtiene correctamente. Normalmente navega a IdleScreen o PlayerScreen.
 */
export default function LoginScreen({ onLoginSuccess }) {
  // ── ESTADO ──────────────────────────────────────────────────────────────────

  /** Controla si mostrar el WebView de Spotify (true) o la pantalla de bienvenida (false). */
  const [showWebView, setShowWebView] = useState(false)

  /** Indica que se está procesando el intercambio de código por token. */
  const [loading, setLoading] = useState(false)

  /** Estado de foco del botón (cambia el estilo al navegar con D-pad). */
  const [buttonFocused, setButtonFocused] = useState(false)

  // ── REFS ─────────────────────────────────────────────────────────────────────

  /**
   * Bandera para evitar procesar la redirección OAuth más de una vez.
   * El WebView puede llamar a onNavigationStateChange varias veces para la misma URL.
   */
  const handledRef = useRef(false)

  // ── VALORES ANIMADOS ─────────────────────────────────────────────────────────

  /**
   * Glow del título: 0 → mínimo, 1 → máximo.
   * useNativeDriver: false porque anima textShadowOpacity.
   */
  const titleGlow = useRef(new Animated.Value(0)).current

  /**
   * Glow del botón: 0 → mínimo, 1 → máximo.
   * useNativeDriver: false porque anima opacity de una capa de color.
   */
  const buttonGlow = useRef(new Animated.Value(0)).current

  /**
   * Escala del botón para el efecto spring al pulsarlo.
   * useNativeDriver: true porque solo anima transform (scale).
   */
  const buttonScale = useRef(new Animated.Value(1)).current

  // ── EFECTOS DE ANIMACIÓN ──────────────────────────────────────────────────────

  /**
   * Inicia los loops de glow al montar el componente.
   * - titleAnimation: ciclo de 4s → opacidad de la sombra del título
   * - buttonAnimation: ciclo de 3s → opacidad del halo del botón
   * Se limpian al desmontar para evitar memory leaks.
   */
  useEffect(() => {
    // Animate title glow
    const titleAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(titleGlow, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: false,
        }),
        Animated.timing(titleGlow, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: false,
        }),
      ])
    )

    // Animate button glow
    const buttonAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(buttonGlow, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: false,
        }),
        Animated.timing(buttonGlow, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: false,
        }),
      ])
    )

    titleAnimation.start()
    buttonAnimation.start()

    return () => {
      titleAnimation.stop()
      buttonAnimation.stop()
    }
  }, [])

  // ── MANEJADORES DE INTERACCIÓN ────────────────────────────────────────────────

  /**
   * Al presionar el botón: reduce ligeramente la escala con un spring suave.
   * Proporciona feedback táctil visual en TV (donde no hay haptics).
   */
  const handlePressIn = () => {
    Animated.spring(buttonScale, {
      toValue: 0.95,   // Reducir al 95% del tamaño original
      useNativeDriver: true,
    }).start()
  }

  /**
   * Al soltar el botón: restaura la escala original con spring.
   */
  const handlePressOut = () => {
    Animated.spring(buttonScale, {
      toValue: 1,
      useNativeDriver: true,
    }).start()
  }

  /**
   * Manejador de cambios de navegación en el WebView de Spotify.
   * Se llama cada vez que el WebView navega a una nueva URL.
   *
   * Detecta la redirección al URI personalizado `mykaraokeapp://callback`
   * que contiene el código de autorización OAuth.
   *
   * @param {object} navState - Estado de navegación del WebView ({ url, ... })
   */
  const handleNavigationChange = async (navState) => {
    const { url } = navState

    // Verificar que la URL es la redirección de Spotify y que no se ha procesado ya
    if (url && url.includes('mykaraokeapp') && !handledRef.current) {
      handledRef.current = true // Marcar como procesado para evitar duplicados

      // Extraer el código de autorización de la URL de redirección
      const codeMatch = url.match(/code=([^&]+)/)
      if (codeMatch) {
        const code = codeMatch[1]
        setLoading(true)
        setShowWebView(false)

        try {
          // Intercambiar el código por access_token + refresh_token via el backend
          const result = await exchangeCodeForToken(code)
          if (result.access_token) {
            onLoginSuccess() // Login exitoso: navegar a la app principal
          } else {
            console.log('Error en token:', JSON.stringify(result))
            setLoading(false)
            handledRef.current = false // Permitir reintento
          }
        } catch (err) {
          console.log('Error:', err.message)
          setLoading(false)
          handledRef.current = false // Permitir reintento
        }
      }
    }
  }

  // ── RENDER: WEBVIEW DE SPOTIFY ────────────────────────────────────────────────

  /**
   * Cuando showWebView es true, mostrar el WebView de autenticación de Spotify
   * en pantalla completa. No se muestra el resto de la UI de login.
   */
  if (showWebView) {
    return (
      <WebView
        source={{ uri: getAuthUrl() }}
        onNavigationStateChange={handleNavigationChange}
        style={{ flex: 1 }}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        originWhitelist={['*']}
        injectedJavaScript={TV_FOCUS_FIX_JS}
      />
    )
  }

  // ── INTERPOLACIONES ANIMADAS ──────────────────────────────────────────────────

  /**
   * Interpola titleGlow (0-1) a textShadowOpacity (0.5-1).
   * Efecto de pulso suave en el glow rosa del título.
   */
  const titleShadowOpacity = titleGlow.interpolate({
    inputRange: [0, 1],
    outputRange: [0.5, 1],
  })

  /**
   * Interpola buttonGlow (0-1) a opacity (0.4-0.9) de la capa de glow del botón.
   */
  const buttonShadowOpacity = buttonGlow.interpolate({
    inputRange: [0, 1],
    outputRange: [0.4, 0.9],
  })

  // ── RENDER PRINCIPAL ──────────────────────────────────────────────────────────

  return (
    <NeonBackground particleIntensity="medium">
      <View style={styles.container}>

        {/* Título con glow pulsante en rosa neón */}
        <Animated.Text
          style={[
            styles.title,
            {
              textShadowRadius: 30,
              textShadowOpacity: titleShadowOpacity,
            },
          ]}
        >
          🎤 Karaoke onFire
        </Animated.Text>

        {/* Subtítulo descriptivo */}
        <Text style={styles.subtitle}>Conecta tu cuenta de Spotify</Text>

        {/* Estado de carga (intercambio de token) o botón de login */}
        {loading ? (
          // Spinner mientras se procesa el token
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.neonPink} />
            <Text style={styles.loadingText}>Conectando...</Text>
          </View>
        ) : (
          // Botón de login con efecto spring + glow animado
          <Animated.View
            style={[
              styles.buttonWrapper,
              {
                transform: [{ scale: buttonScale }], // Spring al pulsar
              },
            ]}
          >
            <TouchableOpacity
              style={[styles.button, buttonFocused && styles.buttonFocused]}
              onPressIn={handlePressIn}
              onPressOut={handlePressOut}
              onFocus={() => setButtonFocused(true)}
              onBlur={() => setButtonFocused(false)}
              onPress={() => {
                handledRef.current = false // Resetear bandera antes de abrir el WebView
                setShowWebView(true)
              }}
              activeOpacity={0.9}
              hasTVPreferredFocus // El mando del Fire TV enfoca este botón automáticamente
            >
              {/* Capa de glow decorativa con opacidad pulsante */}
              <Animated.View
                style={[
                  styles.buttonGlow,
                  {
                    opacity: buttonShadowOpacity,
                  },
                ]}
              />
              <Text style={styles.buttonText}>Conectar con Spotify</Text>
            </TouchableOpacity>
          </Animated.View>
        )}
      </View>
    </NeonBackground>
  )
}
