import { useMemo, useState } from "react";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Breadcrumbs,
  Button,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  IconButton,
  InputLabel,
  Link,
  MenuItem,
  Paper,
  Select,
  type SelectChangeEvent,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableContainer,
  TextField,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { ConfirmDeleteDialog } from "../../components/ConfirmDeleteDialog";
import { EmptyState, ErrorState, LoadingState } from "../../components/FeedbackStates";
import { getFirebaseErrorMessage } from "../../utils/firebaseErrorMessage";
import { formatBrazilPhone } from "../../utils/phone";
import { useAuth } from "../auth/AuthProvider";
import { ContactDialog } from "../contacts/ContactDialog";
import { createContact } from "../contacts/contactsService";
import { useConnectionsRealtime } from "../connections/useConnections";
import { useContactsRealtime } from "../contacts/useContacts";
import {
  createMessage,
  deleteMessage,
  MAX_CONTACTS_PER_MESSAGE,
  updateMessage,
} from "./messagesService";
import { useMessagesRealtime } from "./useMessages";
import type { Message } from "../../types";
import { fromDatetimeLocalValue, toLocalInputValue } from "../../utils/dates";

const formatTs = (d: { toDate: () => Date } | null): string => {
  if (!d) return "—";
  try {
    return d.toDate().toLocaleString();
  } catch {
    return "—";
  }
};

const getStatusLabel = (status: Message["status"]) => {
  return status === "sent" ? "Enviada" : "Agendada";
};

type MessageDialogState = { mode: "create" } | { mode: "edit"; message: Message };

export const MessagesPage = () => {
  const navigate = useNavigate();
  const { connectionId } = useParams();
  const { user } = useAuth();
  const tenantId = user?.uid;
  const { data: connections, loading: connectionsLoading } = useConnectionsRealtime();

  const { data: contacts, loading: contactsLoading, error: contactsError } =
    useContactsRealtime(connectionId);
  const { data: messages, loading: messagesLoading, error: messagesError } =
    useMessagesRealtime(connectionId);

  const [statusFilter, setStatusFilter] = useState<"all" | "sent" | "scheduled">("all");

  const [dialog, setDialog] = useState<MessageDialogState | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [contactDialogOpen, setContactDialogOpen] = useState(false);
  const [contactSaving, setContactSaving] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);

  const [content, setContent] = useState("");
  const [contactIds, setContactIds] = useState<string[]>([]);
  const [schedule, setSchedule] = useState(false);
  const [scheduledLocal, setScheduledLocal] = useState(() => toLocalInputValue(new Date()));

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Message | null>(null);
  const [deleting, setDeleting] = useState(false);
  const selectedConnection = useMemo(
    () => connections.find((connection) => connection.id === connectionId) ?? null,
    [connections, connectionId],
  );

  const filteredMessages = useMemo((): Message[] => {
    if (statusFilter === "all") return messages;
    return messages.filter((m: Message) => m.status === statusFilter);
  }, [messages, statusFilter]);

  const resetForm = (m?: Message) => {
    if (m) {
      setContent(m.content);
      setContactIds(m.contactIds);
      setSchedule(m.status === "scheduled");
      const when = m.scheduledAt?.toDate?.() ?? new Date();
      setScheduledLocal(toLocalInputValue(when));
    } else {
      setContent("");
      setContactIds([]);
      setSchedule(false);
      setScheduledLocal(toLocalInputValue(new Date()));
    }
    setFormError(null);
  };

  const openCreate = () => {
    setActionError(null);
    setDialog({ mode: "create" });
    resetForm();
  };

  const openEdit = (m: Message) => {
    setActionError(null);
    setDialog({ mode: "edit", message: m });
    resetForm(m);
  };

  const onContactsChange = (e: SelectChangeEvent<string[]>) => {
    const v = e.target.value;
    setContactIds(typeof v === "string" ? v.split(",") : v);
  };

  const openCreateContact = () => {
    setContactError(null);
    setContactDialogOpen(true);
  };

  const handleCreateContact = async (input: { name: string; phone: string }) => {
    if (!tenantId || !connectionId) return;

    setContactSaving(true);
    setContactError(null);

    try {
      const id = await createContact(tenantId, connectionId, input);
      if (contactIds.length >= MAX_CONTACTS_PER_MESSAGE) {
        setFormError(
          `Contato criado. Remova um destinatário para selecionar mais de ${MAX_CONTACTS_PER_MESSAGE}.`,
        );
      } else {
        setContactIds((current) => (current.includes(id) ? current : [...current, id]));
      }
      setContactDialogOpen(false);
    } catch (e) {
      setContactError(getFirebaseErrorMessage(e, "Não foi possível salvar o contato."));
    } finally {
      setContactSaving(false);
    }
  };

  const handleSave = async () => {
    if (!tenantId || !connectionId || !selectedConnection) return;
    if (!content.trim() || contactIds.length === 0) return;
    if (contactIds.length > MAX_CONTACTS_PER_MESSAGE) {
      setFormError(`Selecione ate ${MAX_CONTACTS_PER_MESSAGE} contatos por mensagem.`);
      return;
    }

    setSaving(true);
    setFormError(null);
    try {
      if (!dialog) return;

      if (dialog.mode === "create") {
        if (schedule) {
          const scheduledAt = fromDatetimeLocalValue(scheduledLocal);
          if (scheduledAt.getTime() <= Date.now()) {
            setFormError("Agende para um horário futuro.");
            return;
          }
          await createMessage({
            tenantId,
            connectionId,
            contactIds,
            content,
            mode: "scheduled",
            scheduledAt,
          });
        } else {
          await createMessage({
            tenantId,
            connectionId,
            contactIds,
            content,
            mode: "immediate",
          });
        }
      } else {
        if (dialog.message.status === "scheduled") {
          const scheduledAt = fromDatetimeLocalValue(scheduledLocal);
          if (scheduledAt.getTime() <= Date.now()) {
            setFormError("Escolha uma data futura para o agendamento.");
            return;
          }
        }
        await updateMessage(
          dialog.message.id,
          {
            content,
            contactIds,
            scheduledAt:
              dialog.message.status === "scheduled"
                ? fromDatetimeLocalValue(scheduledLocal)
                : undefined,
          },
          dialog.message.status,
        );
      }

      setDialog(null);
    } catch (e) {
      setFormError(getFirebaseErrorMessage(e, "Não foi possível salvar a mensagem."));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = (m: Message) => {
    setDeleteTarget(m);
    setDeleteOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setActionError(null);
    try {
      await deleteMessage(deleteTarget.id);
      setDeleteOpen(false);
      setDeleteTarget(null);
    } catch (e) {
      setActionError(getFirebaseErrorMessage(e, "Não foi possível excluir a mensagem."));
    } finally {
      setDeleting(false);
    }
  };

  const loading = contactsLoading || messagesLoading;
  const error = contactsError ?? messagesError;

  if (!connectionId) return <ErrorState message="Conexão inválida." />;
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
        <Typography color="text.primary">Mensagens</Typography>
      </Breadcrumbs>

      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} className="items-start sm:items-center">
        <div className="flex-1">
          <Typography variant="h5" component="h1" className="font-semibold">
            Mensagens
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {selectedConnection.name}
          </Typography>
        </div>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
          Nova mensagem
        </Button>
      </Stack>

      <Stack direction="row" spacing={1} className="flex-wrap">
        <Chip
          label="Todas"
          color={statusFilter === "all" ? "primary" : "default"}
          onClick={() => setStatusFilter("all")}
        />
        <Chip
          label="Enviadas"
          color={statusFilter === "sent" ? "primary" : "default"}
          onClick={() => setStatusFilter("sent")}
        />
        <Chip
          label="Agendadas"
          color={statusFilter === "scheduled" ? "primary" : "default"}
          onClick={() => setStatusFilter("scheduled")}
        />
      </Stack>

      {loading ? <LoadingState /> : null}
      {error ? <ErrorState message={getFirebaseErrorMessage(error, "Não foi possível carregar as mensagens.")} /> : null}
      {actionError ? <ErrorState message={actionError} /> : null}

      {!loading && !error && filteredMessages.length === 0 ? (
        <EmptyState title="Nenhuma mensagem cadastrada" description="Crie seu primeiro envio nesta conexão." />
      ) : null}

      {!loading && !error && filteredMessages.length > 0 ? (
        <TableContainer component={Paper} elevation={0} className="border border-slate-200">
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Status</TableCell>
                <TableCell>Conteúdo</TableCell>
                <TableCell>Contatos</TableCell>
                <TableCell>Agendado</TableCell>
                <TableCell>Enviado</TableCell>
                <TableCell align="right">Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredMessages.map((m) => (
                <TableRow key={m.id} hover>
                  <TableCell>
                    <Chip
                      size="small"
                      color={m.status === "sent" ? "success" : "warning"}
                      label={getStatusLabel(m.status)}
                    />
                  </TableCell>
                  <TableCell className="max-w-[280px] whitespace-normal break-words">{m.content}</TableCell>
                  <TableCell>{`${m.contactIds.length} destinatário(s)`}</TableCell>
                  <TableCell>{formatTs(m.scheduledAt)}</TableCell>
                  <TableCell>{formatTs(m.sentAt)}</TableCell>
                  <TableCell align="right">
                    <IconButton aria-label="Editar" size="small" onClick={() => openEdit(m)}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton aria-label="Excluir" size="small" onClick={() => confirmDelete(m)}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : null}

      <Dialog open={Boolean(dialog)} onClose={saving ? undefined : () => setDialog(null)} fullWidth maxWidth="sm">
        <DialogTitle>{dialog?.mode === "create" ? "Nova mensagem" : "Editar mensagem"}</DialogTitle>
        <DialogContent className="flex flex-col gap-3 pt-2">
          {formError ? (
            <Alert severity="error" onClose={() => setFormError(null)}>
              {formError}
            </Alert>
          ) : null}

          <TextField
            label="Conteúdo"
            multiline
            minRows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            fullWidth
          />

          <FormControl fullWidth>
            <InputLabel id="contacts-label">Contatos</InputLabel>
            <Select<string[]>
              labelId="contacts-label"
              multiple
              value={contactIds}
              label="Contatos"
              onChange={onContactsChange}
              renderValue={(selected) => `${selected.length} selecionado(s)`}
            >
              {contacts.map((c) => (
                <MenuItem key={c.id} value={c.id}>
                  <Checkbox checked={contactIds.includes(c.id)} />
                  <Typography variant="body2">
                    {c.name} <span className="text-slate-500">({formatBrazilPhone(c.phone)})</span>
                  </Typography>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1}
            alignItems={{ xs: "flex-start", sm: "center" }}
            justifyContent="space-between"
          >
            <Typography variant="caption" color="text.secondary">
              Selecione ate {MAX_CONTACTS_PER_MESSAGE} contatos por mensagem.
            </Typography>
            <Button size="small" startIcon={<AddIcon />} onClick={openCreateContact}>
              Novo contato
            </Button>
          </Stack>

          {dialog?.mode === "create" ? (
            <FormControlLabel
              control={<Switch checked={schedule} onChange={(e) => setSchedule(e.target.checked)} />}
              label="Agendar envio"
            />
          ) : dialog?.message.status === "scheduled" ? (
            <TextField
              label="Agendado para"
              type="datetime-local"
              value={scheduledLocal}
              onChange={(e) => setScheduledLocal(e.target.value)}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
          ) : (
            <Typography variant="body2" color="text.secondary">
              Você pode ajustar o conteúdo e os destinatários desta mensagem.
            </Typography>
          )}

          {dialog?.mode === "create" && schedule ? (
            <TextField
              label="Agendado para"
              type="datetime-local"
              value={scheduledLocal}
              onChange={(e) => setScheduledLocal(e.target.value)}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
          ) : null}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialog(null)} disabled={saving}>
            Cancelar
          </Button>
          <Button
            variant="contained"
            disabled={saving || !content.trim() || contactIds.length === 0}
            onClick={() => void handleSave()}
          >
            {saving ? "Salvando..." : "Salvar"}
          </Button>
        </DialogActions>
      </Dialog>

      <ContactDialog
        open={contactDialogOpen}
        mode="create"
        loading={contactSaving}
        error={contactError}
        onClose={() => {
          if (contactSaving) return;
          setContactDialogOpen(false);
          setContactError(null);
        }}
        onSubmit={handleCreateContact}
      />

      <ConfirmDeleteDialog
        open={deleteOpen}
        title="Excluir mensagem?"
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
