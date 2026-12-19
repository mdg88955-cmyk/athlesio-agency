# Incident triage and Azure diagnostics

Establish expected versus actual behavior, affected version, start and end in UTC, user impact and last known good state. Remove raw identifiers, credentials and request bodies. Use a minimal synthetic reproduction. Compare one failing case with a control. Rank hypotheses by evidence and choose a read that distinguishes them.

For Azure, use supplied redacted summaries first. For authorized read access, confirm tenant, subscription, resource and bounded time window. Check access and query costs first. Correlate deployment changes, error ratio, latency and resource saturation. In Application Insights with the requests schema, adapt this example only after checking field names and sampling:

```kusto
requests
| where timestamp > ago(30m)
| summarize total=count(), failed=countif(success == false), p95=percentile(duration,95) by bin(timestamp,5m)
| order by timestamp asc
```

No live access? Supply the query and expected discriminating signal. Missing rows do not prove recovery. Distinguish observed symptoms, likely cause, uncertainty and next check. Provide a reversible mitigation, regression test, recovery criterion and owner. Prepare a ticket draft. Do not restart, deploy, increase capacity or update tickets without scope-specific approval.
