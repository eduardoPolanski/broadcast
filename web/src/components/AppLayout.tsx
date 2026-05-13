import { Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  AppBar,
  Box,
  Button,
  Container,
  IconButton,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";
import HubIcon from "@mui/icons-material/Hub";
import LogoutIcon from "@mui/icons-material/Logout";
import { useAuth } from "../features/auth/AuthProvider";

export const AppLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const inConnectionsArea = location.pathname.startsWith("/connections");

  return (
    <Box className="min-h-full flex flex-col bg-transparent">
      <AppBar position="sticky" color="inherit" elevation={0} className="border-b border-slate-200/80 bg-white/85">
        <Toolbar className="gap-3 py-2">
          <IconButton edge="start" color="primary" onClick={() => navigate("/connections")} aria-label="Início">
            <HubIcon />
          </IconButton>
          <Box className="flex-1 min-w-0">
            <Typography variant="h6" className="font-semibold leading-tight">
              Broadcast
            </Typography>
            <Typography variant="body2" color="text.secondary" className="hidden sm:block truncate">
              {user?.email ?? ""}
            </Typography>
          </Box>
          <Stack direction="row" spacing={1} className="items-center">
            <Button variant={inConnectionsArea ? "contained" : "outlined"} onClick={() => navigate("/connections")}>
              Conexões
            </Button>
            <Button sx={{ display: { xs: "none", sm: "inline-flex" } }} color="inherit" onClick={() => void logout()}>
              Sair
            </Button>
            <IconButton
              sx={{ display: { xs: "inline-flex", sm: "none" } }}
              color="inherit"
              onClick={() => void logout()}
              aria-label="Sair"
            >
              <LogoutIcon />
            </IconButton>
          </Stack>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" className="flex-1 py-8">
        <Outlet />
      </Container>
    </Box>
  );
};
