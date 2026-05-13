import { useMemo, useState } from "react";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";
import {
  Breadcrumbs,
  Button,
  IconButton,
  Link,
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
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { ConfirmDeleteDialog } from "../../components/ConfirmDeleteDialog";
import { EmptyState, ErrorState, LoadingState } from "../../components/FeedbackStates";
import { getFirebaseErrorMessage } from "../../utils/firebaseErrorMessage";
import { formatBrazilPhone } from "../../utils/phone";
import { useAuth } from "../auth/AuthProvider";
import { useConnectionsRealtime } from "../connections/useConnections";
import { ContactDialog } from "./ContactDialog";
import { createContact, deleteContact, updateContact } from "./contactsService";
import { useContactsRealtime } from "./useContacts";
import type { Contact } from "../../types";

export const ContactsPage = () => {
  const navigate = useNavigate();
  const { connectionId } = useParams();
  const { user } = useAuth();
  const { data: connections, loading: connectionsLoading } = useConnectionsRealtime();
  const { data, loading, error } = useContactsRealtime(connectionId);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<"create" | "edit">("create");
  const [selected, setSelected] = useState<Contact | null>(null);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Contact | null>(null);
  const [deleting, setDeleting] = useState(false);

  const tenantId = user?.uid;
  const selectedConnection = useMemo(
    () => connections.find((connection) => connection.id === connectionId) ?? null,
    [connections, connectionId],
  );

  const openCreate = () => {
    setActionError(null);
    setDialogMode("create");
    setSelected(null);
    setDialogOpen(true);
  };

  const openEdit = (c: Contact) => {
    setActionError(null);
    setDialogMode("edit");
    setSelected(c);
    setDialogOpen(true);
  };

  const handleSave = async (input: { name: string; phone: string }) => {
    if (!tenantId || !connectionId || !selectedConnection) return;
    setSaving(true);
    setActionError(null);
    try {
      if (dialogMode === "create") await createContact(tenantId, connectionId, input);
      else if (selected) await updateContact(selected.id, input);
      setDialogOpen(false);
    } catch (e) {
      setActionError(getFirebaseErrorMessage(e, "Não foi possível salvar o contato."));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = (c: Contact) => {
    setDeleteTarget(c);
    setDeleteOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setActionError(null);
    try {
      await deleteContact(deleteTarget.id);
      setDeleteOpen(false);
      setDeleteTarget(null);
    } catch (e) {
      setActionError(getFirebaseErrorMessage(e, "Não foi possível excluir o contato."));
    } finally {
      setDeleting(false);
    }
  };

  if (!connectionId) {
    return <ErrorState message="Conexão inválida." />;
  }

  if (!tenantId || connectionsLoading) return <LoadingState />;
  if (!selectedConnection) return <ErrorState message="Conexão não encontrada." />;

  return (
    <Stack spacing={3}>
      <Button
        variant="text"
        color="inherit"
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate("/connections")}
        sx={{ alignSelf: "flex-start" }}
      >
        Voltar
      </Button>

      <Breadcrumbs>
        <Link component={RouterLink} to="/connections" underline="hover" color="inherit">
          Conexões
        </Link>
        <Typography color="text.primary">Contatos</Typography>
      </Breadcrumbs>

      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} className="items-start sm:items-center">
        <div className="flex-1">
          <Typography variant="h5" component="h1" className="font-semibold">
            Contatos
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {selectedConnection.name}
          </Typography>
        </div>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
          Novo contato
        </Button>
      </Stack>

      {loading ? <LoadingState /> : null}
      {error ? <ErrorState message={getFirebaseErrorMessage(error, "Não foi possível carregar os contatos.")} /> : null}
      {actionError ? <ErrorState message={actionError} /> : null}

      {!loading && !error && data.length === 0 ? (
        <EmptyState title="Nenhum contato cadastrado" description="Adicione contatos para usar nesta conexão." />
      ) : null}

      {!loading && !error && data.length > 0 ? (
        <TableContainer component={Paper} elevation={0} className="border border-slate-200">
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Nome</TableCell>
                <TableCell>Telefone</TableCell>
                <TableCell align="right">Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.map((c) => (
                <TableRow key={c.id} hover>
                  <TableCell>{c.name}</TableCell>
                  <TableCell>{formatBrazilPhone(c.phone)}</TableCell>
                  <TableCell align="right">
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

      <ContactDialog
        open={dialogOpen}
        mode={dialogMode}
        initialName={selected?.name}
        initialPhone={selected?.phone}
        loading={saving}
        onClose={() => setDialogOpen(false)}
        onSubmit={handleSave}
      />

      <ConfirmDeleteDialog
        open={deleteOpen}
        title="Excluir contato?"
        description="Esta ação não pode ser desfeita."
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
