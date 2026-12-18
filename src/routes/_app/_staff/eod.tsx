import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { Card } from '@/components/ui/Card';
import { ErrorState, Spinner } from '@/components/ui/Feedback';
import { PageHeader } from '@/components/ui/PageHeader';
import { useToast } from '@/components/ui/Toast';
import { EodForm } from '@/components/staff/EodForm';
import { useMeSummary, useSubmitEod } from '@/lib/queries';

export const Route = createFileRoute('/_app/_staff/eod')({ component: EodPage });

function EodPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const summary = useMeSummary();
  const submit = useSubmitEod();

  if (summary.isPending) return <Spinner />;
  if (summary.isError) return <ErrorState error={summary.error} onRetry={() => summary.refetch()} />;

  return (
    <>
      <PageHeader title="Today's card count" subtitle={`${summary.data.location.name}. You can change today's count until midnight.`} />
      <Card className="max-w-xl">
        <EodForm
          initial={summary.data.today}
          submitting={submit.isPending}
          onSubmit={values =>
            submit.mutate(values, {
              onSuccess: () => {
                toast({ tone: 'success', title: 'Count saved' });
                navigate({ to: '/home' });
              },
              onError: error => toast({ tone: 'error', title: 'Count not saved', message: error.message }),
            })
          }
        />
      </Card>
    </>
  );
}
