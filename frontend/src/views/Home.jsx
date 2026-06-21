import { Box, Typography, Button, Container } from '@mui/material';
import { useNavigate } from 'react-router-dom';

// ── Paleta ────────────────────────────────────────────────────────────────────
const C = {
  dark: '#0f2748',
  dark2: '#132f58',
  blue: '#3b82f6',
  blueSoft: '#60a5fa',
  light: '#f6f9ff',
  white: '#ffffff',
  textDark: '#102033',
  muted: '#5b6b82',
};

const DARK_BG =
  'radial-gradient(circle at top right, rgba(59, 130, 246, 0.35), transparent 38%), ' +
  'radial-gradient(circle at 0% 90%, rgba(59, 130, 246, 0.12), transparent 40%), ' +
  'linear-gradient(135deg, #0f2748 0%, #102b52 50%, #0a1b33 100%)';

// ── Helpers de estilo ─────────────────────────────────────────────────────────
function Eyebrow({ children, sx }) {
  return (
    <Typography
      component="p"
      sx={{
        color: C.blue,
        fontSize: { xs: '0.72rem', md: '0.8rem' },
        fontWeight: 700,
        letterSpacing: '0.18em',
        textTransform: 'uppercase',
        mb: 1.5,
        ...sx,
      }}
    >
      {children}
    </Typography>
  );
}

function Heading({ children, tone = 'dark', size = 'md', sx }) {
  const fontSize =
    size === 'lg'
      ? { xs: '2.1rem', sm: '2.7rem', md: '3.3rem' }
      : { xs: '1.75rem', sm: '2.1rem', md: '2.5rem' };
  const dark = tone === 'dark';
  return (
    <Typography
      component="h2"
      sx={{
        fontSize,
        fontWeight: 800,
        lineHeight: 1.15,
        letterSpacing: '-0.02em',
        mb: 2.5,
        ...(dark
          ? {
              background: 'linear-gradient(135deg, #ffffff 0%, #e0e7ff 100%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }
          : { color: C.textDark }),
        ...sx,
      }}
    >
      {children}
    </Typography>
  );
}

function Body({ children, tone = 'dark', sx }) {
  return (
    <Typography
      component="p"
      sx={{
        fontSize: { xs: '1rem', md: '1.12rem' },
        lineHeight: 1.8,
        color: tone === 'dark' ? 'rgba(255, 255, 255, 0.82)' : C.muted,
        mb: 2.5,
        ...sx,
      }}
    >
      {children}
    </Typography>
  );
}

function Mark({ children, tone = 'dark' }) {
  return (
    <Box component="span" sx={{ color: tone === 'dark' ? C.blueSoft : C.blue, fontWeight: 700 }}>
      {children}
    </Box>
  );
}

// Botón primario reutilizable (mantiene el estilo original con brillo)
function PrimaryButton({ children, onClick, sx }) {
  return (
    <Button
      variant="contained"
      size="large"
      onClick={onClick}
      sx={{
        px: { xs: 4, md: 6 },
        py: { xs: 1.4, md: 1.7 },
        fontSize: { xs: '1rem', md: '1.1rem' },
        fontWeight: 600,
        borderRadius: '12px',
        background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
        color: '#fff',
        textTransform: 'none',
        boxShadow: '0 10px 30px rgba(59, 130, 246, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.1) inset',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: '-100%',
          width: '100%',
          height: '100%',
          background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent)',
          transition: 'left 0.5s ease',
        },
        '&:hover': {
          background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
          transform: 'translateY(-3px)',
          boxShadow: '0 15px 40px rgba(59, 130, 246, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.2) inset',
          '&::before': { left: '100%' },
        },
        ...sx,
      }}
    >
      {children}
    </Button>
  );
}

// Sección genérica con fondo claro u oscuro
function Section({ tone = 'dark', id, eyebrow, title, titleSize, center, maxWidth = 'lg', children, sx }) {
  const dark = tone === 'dark';
  return (
    <Box
      component="section"
      id={id}
      sx={{
        py: { xs: 7, md: 11 },
        position: 'relative',
        overflow: 'hidden',
        ...(dark ? { background: DARK_BG, color: '#fff' } : { background: C.light, color: C.textDark }),
        ...sx,
      }}
    >
      <Container maxWidth={maxWidth} sx={{ position: 'relative', zIndex: 1 }}>
        {(eyebrow || title) && (
          <Box sx={{ textAlign: center ? 'center' : 'left', mb: { xs: 4, md: 6 }, ...(center && { maxWidth: 780, mx: 'auto' }) }}>
            {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
            {title && <Heading tone={tone} size={titleSize} sx={{ mb: 0 }}>{title}</Heading>}
          </Box>
        )}
        {children}
      </Container>
    </Box>
  );
}

// ── Datos ─────────────────────────────────────────────────────────────────────
const STEPS = [
  { n: '1', title: 'El docente define el contenido', text: 'Sube un tema, archivo o actividad para que los estudiantes trabajen.' },
  { n: '2', title: 'El estudiante responde', text: 'Educate analiza la respuesta, no solo si está bien o mal.' },
  { n: '3', title: 'La IA detecta el error', text: 'Identifica si hubo confusión conceptual, mala lectura, error de cálculo o falta de base.' },
  { n: '4', title: 'El sistema guía el aprendizaje', text: 'Propone una explicación, una nueva pregunta o un camino de repaso, usando ejemplos conectados con los intereses y conocimientos previos del estudiante.' },
];

const FEATURES = [
  { icon: '🧠', title: 'Tutor IA personalizado', text: 'Acompaña al estudiante con explicaciones adaptadas a su nivel.' },
  { icon: '🔍', title: 'Reconstrucción del error', text: 'Detecta el razonamiento detrás de una respuesta incorrecta.' },
  { icon: '🗺️', title: 'Roadmap de aprendizaje', text: 'Organiza el camino de estudio según avances, errores y objetivos.' },
  { icon: '📊', title: 'Panel docente', text: 'Permite ver qué conceptos dominan los alumnos y dónde se traban.' },
  { icon: '🎯', title: 'Aprendizaje hiper-guiado', text: 'No entrega solo la respuesta: guía al estudiante hasta comprender.' },
  { icon: '🧩', title: 'Aprendizaje basado en intereses', text: 'Adapta las explicaciones a los gustos, conocimientos previos y fortalezas del estudiante para que cada concepto sea más cercano y comprensible.' },
];

const MARQUEE = [
  'Diagnóstico conceptual',
  'Reconstrucción del error',
  'Aprendizaje hiper-guiado',
  'Aprendizaje basado en intereses',
  'Conocimientos previos',
  'Analogías personalizadas',
  'Roadmaps personalizados',
  'Perfil de aprendizaje',
  'Tutor IA',
  'Panel docente',
  'Ritmo del estudiante',
];

const TRADITIONAL = [
  'Corrige correcto / incorrecto.',
  'Todos avanzan al mismo ritmo.',
  'Usa los mismos ejemplos para todo el grupo.',
  'El docente ve solo el resultado.',
  'El error se trata como falla.',
];
const EDUCATE = [
  'Analiza el razonamiento.',
  'Adapta el camino de aprendizaje.',
  'Conecta los temas con los intereses del estudiante.',
  'Detecta fortalezas, preferencias y dificultades.',
  'Usa el error como punto de partida.',
];

// ── Página ────────────────────────────────────────────────────────────────────
export default function Home() {
  const navigate = useNavigate();

  const scrollTo = (id) => () => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const marqueeLoop = [...MARQUEE, ...MARQUEE];

  return (
    <Box>
      {/* ═══ HERO (oscuro) ═══════════════════════════════════════════════════ */}
      <Box
        component="section"
        sx={{
          background: DARK_BG,
          color: '#fff',
          position: 'relative',
          overflow: 'hidden',
          py: { xs: 7, md: 12 },
        }}
      >
        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1.05fr 0.95fr' },
              gap: { xs: 5, md: 6 },
              alignItems: 'center',
            }}
          >
            {/* Columna izquierda */}
            <Box sx={{ textAlign: { xs: 'center', md: 'left' } }}>
              <Eyebrow sx={{ '@media (max-width:899px)': { textAlign: 'center' } }}>
                Aprendizaje personalizado con IA
              </Eyebrow>
              <Typography
                component="h1"
                sx={{
                  fontSize: { xs: '2.2rem', sm: '2.9rem', md: '3.4rem', lg: '3.9rem' },
                  fontWeight: 800,
                  lineHeight: 1.1,
                  letterSpacing: '-0.02em',
                  mb: 3,
                  background: 'linear-gradient(135deg, #ffffff 0%, #e0e7ff 100%)',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Un tutor inteligente que se adapta a las necesidades de cada estudiante
              </Typography>
              <Typography
                sx={{
                  fontSize: { xs: '1.05rem', md: '1.25rem' },
                  lineHeight: 1.7,
                  color: 'rgba(255, 255, 255, 0.85)',
                  mb: 4,
                  maxWidth: 560,
                  mx: { xs: 'auto', md: 0 },
                }}
              >
                Educate no solo corrige respuestas: detecta por qué el estudiante se equivocó y lo
                guía paso a paso hasta comprender.
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  gap: 2,
                  flexWrap: 'wrap',
                  justifyContent: { xs: 'center', md: 'flex-start' },
                }}
              >
                <PrimaryButton onClick={() => navigate('/subjects')}>Comenzar</PrimaryButton>
                <Button
                  variant="outlined"
                  size="large"
                  onClick={scrollTo('como-funciona')}
                  sx={{
                    px: { xs: 4, md: 5 },
                    py: { xs: 1.4, md: 1.7 },
                    fontSize: { xs: '1rem', md: '1.1rem' },
                    fontWeight: 600,
                    borderRadius: '12px',
                    textTransform: 'none',
                    color: '#fff',
                    borderColor: 'rgba(255,255,255,0.35)',
                    backdropFilter: 'blur(4px)',
                    '&:hover': {
                      borderColor: C.blueSoft,
                      backgroundColor: 'rgba(59,130,246,0.12)',
                    },
                  }}
                >
                  Ver cómo funciona
                </Button>
              </Box>
            </Box>

            {/* Columna derecha: mockup */}
            <Box sx={{ position: 'relative' }}>
              {/* glow detrás de la tarjeta */}
              <Box
                sx={{
                  position: 'absolute',
                  inset: -20,
                  background: 'radial-gradient(circle at 50% 30%, rgba(59,130,246,0.35), transparent 70%)',
                  filter: 'blur(20px)',
                  zIndex: 0,
                }}
              />
              <Box
                sx={{
                  position: 'relative',
                  zIndex: 1,
                  borderRadius: 4,
                  overflow: 'hidden',
                  bgcolor: 'rgba(255, 255, 255, 0.97)',
                  border: '1px solid rgba(255,255,255,0.6)',
                  boxShadow: '0 30px 70px rgba(0, 0, 0, 0.45)',
                }}
              >
                {/* barra superior tipo app */}
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    px: 2.5,
                    py: 1.5,
                    bgcolor: C.dark,
                  }}
                >
                  <Box sx={{ display: 'flex', gap: 0.7 }}>
                    {['#ef4444', '#f59e0b', '#22c55e'].map((c) => (
                      <Box key={c} sx={{ width: 11, height: 11, borderRadius: '50%', bgcolor: c }} />
                    ))}
                  </Box>
                  <Typography sx={{ ml: 1, fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>
                    Educate · Sesión de estudio
                  </Typography>
                </Box>

                {/* contenido del mockup */}
                <Box sx={{ p: { xs: 2.5, md: 3 } }}>
                  <MockRow label="Pregunta" color={C.muted}>
                    ¿Por qué la Revolución Industrial comenzó en Inglaterra?
                  </MockRow>
                  <MockRow label="Respuesta del estudiante" color={C.muted}>
                    Porque tenía muchas fábricas.
                  </MockRow>

                  <Box
                    sx={{
                      mt: 2,
                      p: 2,
                      borderRadius: 2.5,
                      bgcolor: 'rgba(59,130,246,0.08)',
                      border: '1px solid rgba(59,130,246,0.25)',
                    }}
                  >
                    <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', color: C.blue, textTransform: 'uppercase', mb: 0.5 }}>
                      Educate detecta
                    </Typography>
                    <Typography sx={{ fontSize: '0.98rem', fontWeight: 600, color: C.textDark }}>
                      Confusión conceptual: causa vs consecuencia.
                    </Typography>
                  </Box>

                  <Box sx={{ mt: 2, display: 'flex', alignItems: 'flex-start', gap: 1.2 }}>
                    <Box
                      sx={{
                        flexShrink: 0,
                        width: 26,
                        height: 26,
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.9rem',
                        mt: 0.2,
                      }}
                    >
                      →
                    </Box>
                    <Box>
                      <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', color: C.muted, textTransform: 'uppercase', mb: 0.3 }}>
                        Siguiente paso
                      </Typography>
                      <Typography sx={{ fontSize: '0.95rem', color: C.textDark }}>
                        Repasar capital, carbón, comercio y tecnología.
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* ═══ EL PROBLEMA DE LAS 2 SIGMA (claro) ═════════════════════════════ */}
      <Section tone="light" eyebrow="Introducción">
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1.05fr 0.95fr' },
            gap: { xs: 4, md: 6 },
            alignItems: 'center',
            mt: { xs: -2, md: -3 },
          }}
        >
          <Box>
            <Heading tone="light" size="lg">El problema de las 2 sigma</Heading>
            <Body tone="light">
              Benjamin Bloom mostró que los estudiantes con tutoría individual pueden rendir muy
              por encima de quienes aprenden en clases tradicionales.
            </Body>
            <Body tone="light" sx={{ mb: 0 }}>
              La pregunta es simple: <Mark tone="light">¿cómo darle a cada estudiante un tutor
              personal sin hacerlo inviable a gran escala?</Mark>
            </Body>
          </Box>

          {/* Card lateral */}
          <Box
            sx={{
              p: { xs: 3, md: 4 },
              borderRadius: 4,
              bgcolor: C.white,
              border: '1px solid #e6edf7',
              boxShadow: '0 20px 50px rgba(16, 32, 51, 0.08)',
            }}
          >
            <Typography sx={{ fontSize: '1.1rem', fontWeight: 700, color: C.textDark, mb: 2.5 }}>
              Educate responde con IA
            </Typography>
            {['Tutoría personalizada', 'Ritmo adaptativo', 'Diagnóstico del error', 'Guía paso a paso', 'Métricas para docentes'].map((t) => (
              <CheckItem key={t} tone="light" text={t} />
            ))}
          </Box>
        </Box>
      </Section>

      {/* ═══ NO CORREGIMOS RESPUESTAS (oscuro) ══════════════════════════════ */}
      <Section tone="dark" eyebrow="Qué hacemos">
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
            gap: { xs: 4, md: 6 },
            alignItems: 'center',
            mt: { xs: -2, md: -3 },
          }}
        >
          <Box>
            <Heading tone="dark">
              No corregimos respuestas. Reconstruimos el razonamiento del estudiante.
            </Heading>
            <Body tone="dark" sx={{ mb: 0 }}>
              Dos alumnos pueden fallar la misma pregunta por motivos completamente distintos.
              Educate diagnostica el razonamiento detrás de cada error e identifica el concepto
              exacto que no quedó claro. A este enfoque lo llamamos{' '}
              <Mark>aprendizaje hiper-guiado</Mark>.
            </Body>
          </Box>

          {/* Ejemplo concreto */}
          <Box
            sx={{
              p: { xs: 3, md: 3.5 },
              borderRadius: 4,
              bgcolor: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.12)',
              backdropFilter: 'blur(6px)',
            }}
          >
            <ExampleRow label="Respuesta incorrecta" accent="#f59e0b">
              “El agua hierve porque tiene fuego.”
            </ExampleRow>
            <ExampleRow label="Diagnóstico de Educate" accent={C.blueSoft}>
              El estudiante asocia el fenómeno solo con la fuente de calor, pero no comprende el
              cambio de estado.
            </ExampleRow>
            <ExampleRow label="Intervención" accent="#22c55e" last>
              Repasar energía térmica, temperatura y ebullición con una explicación guiada.
            </ExampleRow>
          </Box>
        </Box>
      </Section>

      {/* ═══ CÓMO FUNCIONA (claro) ══════════════════════════════════════════ */}
      <Section tone="light" id="como-funciona" eyebrow="Cómo funciona" title="Cómo funciona Educate" center>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(4, 1fr)' },
            gap: 3,
          }}
        >
          {STEPS.map((s) => (
            <Box
              key={s.n}
              sx={{
                position: 'relative',
                p: { xs: 3, md: 3.5 },
                borderRadius: 4,
                bgcolor: C.white,
                border: '1px solid #e6edf7',
                boxShadow: '0 16px 40px rgba(16, 32, 51, 0.06)',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': { transform: 'translateY(-6px)', boxShadow: '0 22px 50px rgba(16, 32, 51, 0.12)' },
              }}
            >
              <Box
                sx={{
                  width: 42,
                  height: 42,
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: '1.1rem',
                  mb: 2,
                  boxShadow: '0 8px 18px rgba(59,130,246,0.35)',
                }}
              >
                {s.n}
              </Box>
              <Typography sx={{ fontSize: '1.05rem', fontWeight: 700, color: C.textDark, mb: 1 }}>
                {s.title}
              </Typography>
              <Typography sx={{ fontSize: '0.95rem', lineHeight: 1.6, color: C.muted }}>
                {s.text}
              </Typography>
            </Box>
          ))}
        </Box>
      </Section>

      {/* ═══ RECONSTRUCCIÓN DEL ERROR (oscuro) ══════════════════════════════ */}
      <Section tone="dark" eyebrow="El diferenciador" title="Reconstrucción del error" maxWidth="md">
        <Body tone="dark">
          Cuando el alumno se equivoca, Educate no se limita a mostrar la respuesta correcta.
          Analiza qué tipo de error cometió, detecta el concepto no comprendido que lo originó y
          lo redirige al punto exacto donde se trabó su razonamiento.
        </Body>
        <Box
          sx={{
            mt: 4,
            p: { xs: 3, md: 4 },
            borderLeft: `4px solid ${C.blue}`,
            borderRadius: '0 14px 14px 0',
            bgcolor: 'rgba(59, 130, 246, 0.10)',
          }}
        >
          <Typography
            sx={{
              fontSize: { xs: '1.15rem', md: '1.45rem' },
              fontWeight: 500,
              lineHeight: 1.55,
              color: 'rgba(255,255,255,0.96)',
              fontStyle: 'italic',
            }}
          >
            Es la diferencia entre decirle “está mal” y mostrarle “acá está el porqué, empecemos
            desde acá”.
          </Typography>
        </Box>
      </Section>

      {/* ═══ APRENDIZAJE BASADO EN INTERESES (oscuro) ═══════════════════════ */}
      <Section tone="dark" eyebrow="Personalización">
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
            gap: { xs: 4, md: 6 },
            alignItems: 'center',
            mt: { xs: -2, md: -3 },
          }}
        >
          <Box>
            <Heading tone="dark">Aprendizaje basado en intereses</Heading>
            <Body tone="dark" sx={{ mb: 0 }}>
              Cada estudiante llega al aula con intereses, experiencias y conocimientos distintos.
              Educate usa esa información para construir explicaciones más significativas:{' '}
              <Mark>conecta los temas nuevos con ejemplos familiares</Mark>, detecta qué áreas
              domina mejor y adapta el camino de aprendizaje según su perfil.
            </Body>
          </Box>

          {/* Ejemplo concreto */}
          <Box
            sx={{
              p: { xs: 3, md: 3.5 },
              borderRadius: 4,
              bgcolor: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.12)',
              backdropFilter: 'blur(6px)',
            }}
          >
            <ExampleRow label="Tema" accent="#94a3b8">
              Fracciones
            </ExampleRow>
            <ExampleRow label="Interés detectado" accent="#22c55e">
              Fútbol
            </ExampleRow>
            <ExampleRow label="Explicación de Educate" accent={C.blueSoft}>
              “Si un equipo hizo 3 goles de 5 tiros al arco, convirtió 3/5 de sus oportunidades.
              Esa fracción representa una parte del total.”
            </ExampleRow>
            <ExampleRow label="Siguiente paso" accent="#f59e0b" last>
              Resolver una nueva pregunta usando posesión, pases completados o tiros al arco.
            </ExampleRow>
          </Box>
        </Box>
      </Section>

      {/* ═══ FUNCIONALIDADES (claro) ════════════════════════════════════════ */}
      <Section tone="light" eyebrow="Funcionalidades" title="Todo lo que Educate pone en juego" center>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(3, 1fr)' },
            gap: 3,
          }}
        >
          {FEATURES.map((f) => (
            <Box
              key={f.title}
              sx={{
                p: { xs: 3, md: 3.5 },
                borderRadius: 4,
                bgcolor: C.white,
                border: '1px solid #e6edf7',
                boxShadow: '0 16px 40px rgba(16, 32, 51, 0.06)',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                  transform: 'translateY(-6px)',
                  borderColor: 'rgba(59,130,246,0.4)',
                  boxShadow: '0 22px 50px rgba(16, 32, 51, 0.12)',
                },
              }}
            >
              <Box
                sx={{
                  width: 52,
                  height: 52,
                  borderRadius: '14px',
                  bgcolor: 'rgba(59,130,246,0.10)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.6rem',
                  mb: 2,
                }}
              >
                {f.icon}
              </Box>
              <Typography sx={{ fontSize: '1.1rem', fontWeight: 700, color: C.textDark, mb: 1 }}>
                {f.title}
              </Typography>
              <Typography sx={{ fontSize: '0.95rem', lineHeight: 1.6, color: C.muted }}>
                {f.text}
              </Typography>
            </Box>
          ))}
        </Box>
      </Section>

      {/* ═══ COMPARATIVA (oscuro) ═══════════════════════════════════════════ */}
      <Section tone="dark" eyebrow="El contraste" title="Educación tradicional vs Educate" center maxWidth="md">
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
            gap: 3,
          }}
        >
          {/* Tradicional */}
          <Box
            sx={{
              p: { xs: 3, md: 4 },
              borderRadius: 4,
              bgcolor: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.10)',
            }}
          >
            <Typography sx={{ fontSize: '1.2rem', fontWeight: 700, color: 'rgba(255,255,255,0.85)', mb: 2.5 }}>
              Educación tradicional
            </Typography>
            {TRADITIONAL.map((t) => (
              <CheckItem key={t} tone="dark" type="cross" text={t} />
            ))}
          </Box>

          {/* Educate */}
          <Box
            sx={{
              p: { xs: 3, md: 4 },
              borderRadius: 4,
              background: 'linear-gradient(135deg, rgba(59,130,246,0.22), rgba(37,99,235,0.10))',
              border: '1px solid rgba(96,165,250,0.45)',
              boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
            }}
          >
            <Typography sx={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff', mb: 2.5 }}>
              Educate
            </Typography>
            {EDUCATE.map((t) => (
              <CheckItem key={t} tone="dark" type="check" text={t} />
            ))}
          </Box>
        </Box>
      </Section>

      {/* ═══ CARRUSEL MARQUEE (claro) ═══════════════════════════════════════ */}
      <Box component="section" sx={{ bgcolor: C.light, py: { xs: 6, md: 9 }, overflow: 'hidden' }}>
        <Container maxWidth="lg" sx={{ mb: { xs: 3, md: 4 } }}>
          <Box sx={{ textAlign: 'center', maxWidth: 720, mx: 'auto' }}>
            <Eyebrow>Conceptos clave</Eyebrow>
            <Heading tone="light" sx={{ mb: 0 }}>Un ecosistema de aprendizaje</Heading>
          </Box>
        </Container>

        <Box
          className="marquee"
          sx={{
            width: '100%',
            overflow: 'hidden',
            // máscara suave en los bordes
            WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)',
            maskImage: 'linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)',
            '&:hover .marquee-track': { animationPlayState: 'paused' },
          }}
        >
          <Box
            className="marquee-track"
            sx={{
              display: 'flex',
              gap: 3,
              width: 'max-content',
              py: 1,
              animation: 'scrollMarquee 32s linear infinite',
              '@keyframes scrollMarquee': {
                '0%': { transform: 'translateX(0)' },
                '100%': { transform: 'translateX(-50%)' },
              },
            }}
          >
            {marqueeLoop.map((label, i) => (
              <Box
                key={`${label}-${i}`}
                sx={{
                  flexShrink: 0,
                  px: 3.5,
                  py: 2,
                  borderRadius: 3,
                  bgcolor: C.white,
                  border: '1px solid #e6edf7',
                  boxShadow: '0 10px 24px rgba(16, 32, 51, 0.07)',
                  color: C.dark,
                  fontWeight: 700,
                  fontSize: '1rem',
                  whiteSpace: 'nowrap',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.2,
                }}
              >
                <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: C.blue, flexShrink: 0 }} />
                {label}
              </Box>
            ))}
          </Box>
        </Box>
      </Box>

      {/* ═══ CTA FINAL (oscuro) ═════════════════════════════════════════════ */}
      <Box
        component="section"
        sx={{ background: DARK_BG, color: '#fff', position: 'relative', overflow: 'hidden', py: { xs: 8, md: 12 } }}
      >
        <Container maxWidth="md" sx={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <Heading tone="dark" size="lg">
            Empezá a enseñar de otra manera
          </Heading>
          <Body tone="dark" sx={{ maxWidth: 640, mx: 'auto', mb: 4 }}>
            Sacá el máximo potencial de cada estudiante con una tecnología que entiende cómo
            aprende. Porque, como decía John Dewey, la educación no es una preparación para la
            vida: la educación es la vida misma.
          </Body>
          <PrimaryButton onClick={() => navigate('/subjects')}>Comenzar</PrimaryButton>
        </Container>
      </Box>
    </Box>
  );
}

// ── Sub-componentes de apoyo ──────────────────────────────────────────────────
function MockRow({ label, children, color }) {
  return (
    <Box sx={{ mb: 1.5 }}>
      <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', color, textTransform: 'uppercase', mb: 0.3 }}>
        {label}
      </Typography>
      <Typography sx={{ fontSize: '0.98rem', color: C.textDark, fontWeight: 500 }}>{children}</Typography>
    </Box>
  );
}

function ExampleRow({ label, children, accent, last }) {
  return (
    <Box sx={{ mb: last ? 0 : 2.5 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.6 }}>
        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: accent }} />
        <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', color: accent, textTransform: 'uppercase' }}>
          {label}
        </Typography>
      </Box>
      <Typography sx={{ fontSize: '1rem', lineHeight: 1.6, color: 'rgba(255,255,255,0.9)', pl: 2 }}>
        {children}
      </Typography>
    </Box>
  );
}

function CheckItem({ text, tone = 'light', type = 'check' }) {
  const isCross = type === 'cross';
  const symbol = isCross ? '✕' : '✓';
  const color = isCross ? '#94a3b8' : tone === 'dark' ? '#4ade80' : '#16a34a';
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.3, mb: 1.5 }}>
      <Box
        sx={{
          flexShrink: 0,
          width: 22,
          height: 22,
          borderRadius: '50%',
          mt: 0.1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '0.75rem',
          fontWeight: 800,
          color,
          bgcolor: isCross
            ? 'rgba(148,163,184,0.15)'
            : tone === 'dark'
            ? 'rgba(74,222,128,0.15)'
            : 'rgba(22,163,74,0.12)',
        }}
      >
        {symbol}
      </Box>
      <Typography
        sx={{
          fontSize: '0.98rem',
          lineHeight: 1.5,
          color: tone === 'dark' ? 'rgba(255,255,255,0.88)' : C.textDark,
        }}
      >
        {text}
      </Typography>
    </Box>
  );
}
