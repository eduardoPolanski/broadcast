import { Alert, Box, CircularProgress, Typography } from "@mui/material";

export const LoadingState = ({ label = "Carregando..." }: { label?: string }) => (
  <Box className="flex flex-col items-center justify-center gap-3 py-10">
    <CircularProgress />
    <Typography variant="body2" color="text.secondary">
      {label}
    </Typography>
  </Box>
);

export const ErrorState = ({ message }: { message: string }) => (
  <Alert severity="error" className="my-4">
    {message}
  </Alert>
);

export const EmptyState = ({
  title,
  description,
}: {
  title: string;
  description?: string;
}) => (
  <Box className="rounded-xl border border-dashed border-slate-300 bg-white/90 px-8 py-10 text-center">
    <Typography variant="subtitle1" className="font-semibold">
      {title}
    </Typography>
    {description ? (
      <Typography variant="body2" color="text.secondary" className="mt-2 max-w-md mx-auto">
        {description}
      </Typography>
    ) : null}
  </Box>
);
