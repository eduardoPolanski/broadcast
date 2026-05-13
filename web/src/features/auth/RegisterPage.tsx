import { useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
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

export const RegisterPage = () => {
  const navigate = useNavigate();
  const { register, authError, clearAuthError, firebaseConfigured } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseConfigured) return;
    setSubmitting(true);
    clearAuthError();
    try {
      await register(email.trim(), password);
      navigate("/connections", { replace: true });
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
          Criar conta
        </Typography>
        <Typography variant="body2" color="text.secondary" className="mb-7 max-w-md">
          Crie sua conta para começar a organizar seus envios.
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
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            fullWidth
            helperText="Use uma senha segura."
          />
          <Button type="submit" variant="contained" disabled={submitting || !firebaseConfigured}>
            {submitting ? "Criando..." : "Cadastrar"}
          </Button>
        </Box>

        <Typography variant="body2" className="mt-5">
          Já tem conta?{" "}
          <Link component={RouterLink} to="/login">
            Entrar
          </Link>
        </Typography>
      </Paper>
    </Container>
  );
};
