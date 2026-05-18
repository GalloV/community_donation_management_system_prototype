import { AuditLog } from "@/lib/api";
import { Table, Thead, Th, Tbody, Tr, Td } from "@/components/ui/Table";

export function AuditLogTable({ logs }: { logs: AuditLog[] }) {
  if (logs.length === 0) {
    return <p className="text-sm text-stone-500">No audit logs yet.</p>;
  }
  return (
    <Table>
      <Thead>
        <Tr>
          <Th>Timestamp</Th>
          <Th>Action</Th>
          <Th>Actor</Th>
          <Th>Details</Th>
        </Tr>
      </Thead>
      <Tbody>
        {logs.map((log) => (
          <Tr key={log.id}>
            <Td className="font-mono text-xs text-stone-500 whitespace-nowrap">
              {new Date(log.timestamp).toLocaleString()}
            </Td>
            <Td className="font-mono text-xs">{log.action}</Td>
            <Td className="text-xs">{log.actor_identity}</Td>
            <Td className="text-xs text-stone-500 max-w-xs truncate">{log.details}</Td>
          </Tr>
        ))}
      </Tbody>
    </Table>
  );
}
