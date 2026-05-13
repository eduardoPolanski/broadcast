import { useEffect, useState } from "react";
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from "@mui/material";
import { formatBrazilPhone, isValidBrazilPhone, normalizeBrazilPhone } from "../../utils/phone";

export type ContactDialogProps = {
  open: boolean;
  mode: "create" | "edit";
  initialName?: string;
  initialPhone?: string;
  loading?: boolean;
  error?: string | null;
  onClose: () => void;
  onSubmit: (input: { name: string; phone: string }) => void | Promise<void>;
};

export const ContactDialog = ({
  open,
  mode,
  initialName,
  initialPhone,
  loading,
  error,
  onClose,
  onSubmit,
}: ContactDialogProps) => {
  const [name, setName] = useState(initialName ?? "");
  const [phone, setPhone] = useState(formatBrazilPhone(initialPhone ?? ""));

  useEffect(() => {
    if (!open) return;
    setName(initialName ?? "");
    setPhone(formatBrazilPhone(initialPhone ?? ""));
  }, [open, initialName, initialPhone]);

  const validPhone = isValidBrazilPhone(phone);

  return (
    <Dialog open={open} onClose={loading ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>{mode === "create" ? "Novo contato" : "Editar contato"}</DialogTitle>
      <DialogContent className="flex flex-col gap-2 pt-2">
        {error ? <Alert severity="error">{error}</Alert> : null}
        <TextField
          autoFocus
          label="Nome"
          fullWidth
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <TextField
          label="Telefone"
          fullWidth
          value={phone}
          onChange={(e) => setPhone(formatBrazilPhone(e.target.value))}
          placeholder="(11) 99999-9999"
          helperText={validPhone || !phone ? "Informe DDD e número." : "Digite um telefone válido com DDD."}
          error={Boolean(phone) && !validPhone}
          inputProps={{ maxLength: 15, inputMode: "numeric" }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          disabled={loading || !name.trim() || !validPhone}
          onClick={() => void onSubmit({ name, phone: normalizeBrazilPhone(phone) })}
        >
          {loading ? "Salvando..." : "Salvar"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
