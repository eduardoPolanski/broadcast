import { useState } from "react";
import { Link as RouterLink, useNavigate, useLocation } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Container,
  Link,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import { useAuth } from "./AuthProvider";

export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, authError, clearAuthError, firebaseConfigured } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const from = (location.state as { from?: string } | null)?.from ?? "/connections";

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseConfigured) return;
    setSubmitting(true);
    clearAuthError();
    try {
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch {
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container maxWidth="sm" className="min-h-full flex items-center py-12">
      <Paper elevation={0} className="w-full border border-slate-200/80 p-7 sm:p-9">
        <Typography variant="overline" color="primary" className="font-semibold tracking-[0.14em]">
          Broadcast
        </Typography>
        <Typography variant="h5" component="h1" gutterBottom>
          Entrar
        </Typography>
        <Typography variant="body2" color="text.secondary" className="mb-7 max-w-md">
          Acesse sua conta para gerenciar conexões, contatos e envios.
        </Typography>

        {!firebaseConfigured ? (
          <Alert severity="warning" className="mb-4">
            A configuração do Firebase está incompleta.
          </Alert>
        ) : null}

        {authError ? (
          <Alert severity="error" className="mb-4" onClose={clearAuthError}>
            {authError}
          </Alert>
        ) : null}

        <Box component="form" onSubmit={onSubmit} className="mt-2 flex flex-col gap-4">
          <TextField
            label="Email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            fullWidth
          />
          <TextField
            label="Senha"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            fullWidth
          />
          <Button type="submit" variant="contained" disabled={submitting || !firebaseConfigured}>
            {submitting ? "Entrando..." : "Entrar"}
          </Button>
        </Box>

        <Typography variant="body2" className="mt-5">
          Não tem conta?{" "}
          <Link component={RouterLink} to="/register">
            Cadastre-se
          </Link>
        </Typography>
      </Paper>
    </Container>
  );
};
