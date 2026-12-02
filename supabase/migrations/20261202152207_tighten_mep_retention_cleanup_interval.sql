-- Keep the MEP retention cleanup lag short so runs do not linger beyond seven days.
select cron.unschedule(jobid)
from cron.job
where jobname = 'buurtboerderij-expire-mep';

select cron.schedule(
  'buurtboerderij-expire-mep',
  '*/15 * * * *',
  'select private.cleanup_expired_mep_runs();'
);
