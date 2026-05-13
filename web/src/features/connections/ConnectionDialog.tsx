import { useEffect, useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from "@mui/material";

export type ConnectionDialogMode = "create" | "edit";

export type ConnectionDialogProps = {
  open: boolean;
  mode: ConnectionDialogMode;
  initialName?: string;
  loading?: boolean;
  onClose: () => void;
  onSubmit: (name: string) => void | Promise<void>;
};

export const ConnectionDialog = ({
  open,
  mode,
  initialName,
  loading,
  onClose,
  onSubmit,
}: ConnectionDialogProps) => {
  const [name, setName] = useState(initialName ?? "");

  useEffect(() => {
    if (!open) return;
    setName(initialName ?? "");
  }, [open, initialName]);

  return (
    <Dialog open={open} onClose={loading ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>{mode === "create" ? "Nova conexão" : "Editar conexão"}</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          margin="dense"
          label="Nome"
          fullWidth
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          disabled={loading || !name.trim()}
          onClick={() => void onSubmit(name)}
        >
          {loading ? "Salvando..." : "Salvar"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
