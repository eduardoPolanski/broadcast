import { useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Button,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableContainer,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import ContactsIcon from "@mui/icons-material/Contacts";
import MessageIcon from "@mui/icons-material/Message";
import { ConfirmDeleteDialog } from "../../components/ConfirmDeleteDialog";
import { EmptyState, ErrorState, LoadingState } from "../../components/FeedbackStates";
import { getFirebaseErrorMessage } from "../../utils/firebaseErrorMessage";
import { useAuth } from "../auth/AuthProvider";
import { countContactsByConnection } from "../contacts/contactsService";
import { countMessagesByConnection } from "../messages/messagesService";
import { ConnectionDialog } from "./ConnectionDialog";
import { createConnection, deleteConnection, updateConnection } from "./connectionsService";
import { useConnectionsRealtime } from "./useConnections";
import type { Connection } from "../../types";

export const ConnectionsPage = () => {
  const { user } = useAuth();
  const { data, loading, error } = useConnectionsRealtime();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<"create" | "edit">("create");
  const [selected, setSelected] = useState<Connection | null>(null);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Connection | null>(null);
  const [deleting, setDeleting] = useState(false);

  const tenantId = user?.uid;

  const openCreate = () => {
    setActionError(null);
    setDialogMode("create");
    setSelected(null);
    setDialogOpen(true);
  };

  const openEdit = (c: Connection) => {
    setActionError(null);
    setDialogMode("edit");
    setSelected(c);
    setDialogOpen(true);
  };

  const handleSave = async (name: string) => {
    if (!tenantId) return;
    setSaving(true);
    setActionError(null);
    try {
      if (dialogMode === "create") await createConnection(tenantId, name);
      else if (selected) await updateConnection(selected.id, name);
      setDialogOpen(false);
    } catch (e) {
      setActionError(getFirebaseErrorMessage(e, "Não foi possível salvar a conexão."));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = (c: Connection) => {
    setDeleteTarget(c);
    setDeleteOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget || !tenantId) return;
    setDeleting(true);
    setActionError(null);
    try {
      const [contactsCount, messagesCount] = await Promise.all([
        countContactsByConnection(tenantId, deleteTarget.id),
        countMessagesByConnection(tenantId, deleteTarget.id),
      ]);

      if (contactsCount > 0 || messagesCount > 0) {
        setActionError("Remova os contatos e as mensagens vinculadas antes de excluir a conexão.");
        setDeleteOpen(false);
        setDeleteTarget(null);
        return;
      }

      await deleteConnection(deleteTarget.id);
      setDeleteOpen(false);
      setDeleteTarget(null);
    } catch (e) {
      setActionError(getFirebaseErrorMessage(e, "Não foi possível excluir a conexão."));
    } finally {
      setDeleting(false);
    }
  };

  if (!tenantId) return <LoadingState />;

  return (
    <Stack spacing={3}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} className="items-start sm:items-center">
        <div className="flex-1">
          <Typography variant="h5" component="h1" className="font-semibold">
            Conexões
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Organize seus canais de atendimento e campanhas em um só lugar.
          </Typography>
        </div>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
          Nova conexão
        </Button>
      </Stack>

      {loading ? <LoadingState /> : null}
      {error ? <ErrorState message={getFirebaseErrorMessage(error, "Não foi possível carregar as conexões.")} /> : null}
      {actionError ? <ErrorState message={actionError} /> : null}

      {!loading && !error && data.length === 0 ? (
        <EmptyState
          title="Nenhuma conexão cadastrada"
          description="Crie a primeira conexão para começar."
        />
      ) : null}

      {!loading && !error && data.length > 0 ? (
        <TableContainer component={Paper} elevation={0} className="border border-slate-200">
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Nome</TableCell>
                <TableCell align="right">Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.map((c) => (
                <TableRow key={c.id} hover>
                  <TableCell>{c.name}</TableCell>
                  <TableCell align="right">
                    <IconButton
                      component={RouterLink}
                      to={`/connections/${c.id}/contacts`}
                      aria-label="Contatos"
                      size="small"
                    >
                      <ContactsIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      component={RouterLink}
                      to={`/connections/${c.id}/messages`}
                      aria-label="Mensagens"
                      size="small"
                    >
                      <MessageIcon fontSize="small" />
                    </IconButton>
                    <IconButton aria-label="Editar" size="small" onClick={() => openEdit(c)}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton aria-label="Excluir" size="small" onClick={() => confirmDelete(c)}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : null}

      <ConnectionDialog
        open={dialogOpen}
        mode={dialogMode}
        initialName={selected?.name}
        loading={saving}
        onClose={() => setDialogOpen(false)}
        onSubmit={handleSave}
      />

      <ConfirmDeleteDialog
        open={deleteOpen}
        title="Excluir conexão?"
        description="Essa ação é permanente. Antes de excluir, remova os contatos e as mensagens vinculadas."
        loading={deleting}
        onClose={() => {
          if (deleting) return;
          setDeleteOpen(false);
          setDeleteTarget(null);
        }}
        onConfirm={handleDelete}
      />
    </Stack>
  );
};
