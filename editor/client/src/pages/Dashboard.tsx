import { Link } from 'react-router-dom'
import { MessageSquareWarning, FileText, ArrowUpToLine, Clock, MoreHorizontal, Circle, ArrowUpSquare } from 'lucide-react'

const CARDS = [
  { label: 'Pending Reviews', value: '12', icon: <MessageSquareWarning size={16} color="#facc15" /> },
  { label: 'Drafts', value: '8', icon: <FileText size={16} color="#e5e5e5" /> },
  { label: 'Published Today', value: '24', icon: <ArrowUpToLine size={16} color="#22c55e" /> },
  { label: 'Scheduled', value: '5', icon: <Clock size={16} color="#3b82f6" /> },
]

const QUEUE = [
  { title: 'The Daily Tech Brief', submitter: 'Alex Mercer', status: 'Reviewing', statusColor: '#facc15', priority: 'High', priorityColor: '#ef4444', time: '10m ago' },
  { title: 'Design Systems Weekly', submitter: 'Sarah Chen', status: 'Pending', statusColor: '#737373', priority: 'Normal', priorityColor: '#a3a3a3', time: '45m ago' },
  { title: 'Startup Stories: Ep 12', submitter: 'Marcus Johnson', status: 'Reviewing', statusColor: '#facc15', priority: 'Normal', priorityColor: '#a3a3a3', time: '2h ago' },
  { title: 'AI Frontiers', submitter: 'Elena Rostova', status: 'Pending', statusColor: '#737373', priority: 'High', priorityColor: '#ef4444', time: '3h ago' },
]

const ACTIVITY = [
  { text: 'Sarah published Episode 42: The Future of Remote Work', time: 'Just now', dotColor: '#22c55e' },
  { text: 'Mike flagged Tech Talk: Q3 Earnings for review', time: '15 mins ago', dotColor: '#facc15' },
  { text: 'David created draft Interview with CEO John Doe', time: '1 hour ago', dotColor: '#737373' },
  { text: 'Emma scheduled Weekly Roundup #89', time: '3 hours ago', dotColor: '#3b82f6' },
]

export default function Dashboard() {
  return (
    <div style={{ fontFamily: 'Inter, sans-serif' }}>
      <p style={{ color: '#888', fontSize: '16px', marginBottom: '32px' }}>Real-time pulse of your publication pipeline.</p>
      
      {/* 4 Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px', marginBottom: '32px' }}>
        {CARDS.map((c) => (
          <div key={c.label} style={{ background: '#111', border: '1px solid #222', borderRadius: '4px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <span style={{ color: '#888', fontSize: '12px', fontWeight: 600, letterSpacing: '0.02em' }}>{c.label}</span>
              {c.icon}
            </div>
            <div style={{ color: '#fff', fontSize: '36px', fontWeight: 700 }}>{c.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '24px' }}>
        {/* Priority Queue */}
        <div style={{ background: '#0a0a0a', border: '1px solid #222', borderRadius: '4px' }}>
          <div style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #222' }}>
            <h2 style={{ color: '#fff', fontSize: '20px', fontWeight: 600, margin: 0 }}>Priority Queue</h2>
            <MoreHorizontal size={20} color="#888" />
          </div>
          
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: '16px 24px', color: '#666', fontSize: '12px', fontWeight: 600, borderBottom: '1px solid #222' }}>Podcast Title</th>
                <th style={{ textAlign: 'left', padding: '16px 24px', color: '#666', fontSize: '12px', fontWeight: 600, borderBottom: '1px solid #222' }}>Submitter</th>
                <th style={{ textAlign: 'left', padding: '16px 24px', color: '#666', fontSize: '12px', fontWeight: 600, borderBottom: '1px solid #222' }}>Status</th>
                <th style={{ textAlign: 'left', padding: '16px 24px', color: '#666', fontSize: '12px', fontWeight: 600, borderBottom: '1px solid #222' }}>Priority</th>
                <th style={{ textAlign: 'right', padding: '16px 24px', color: '#666', fontSize: '12px', fontWeight: 600, borderBottom: '1px solid #222' }}>Time Added</th>
              </tr>
            </thead>
            <tbody>
              {QUEUE.map((item, i) => (
                <tr key={i} style={{ borderBottom: i < QUEUE.length - 1 ? '1px solid #222' : 'none' }}>
                  <td style={{ padding: '20px 24px', color: '#fff', fontSize: '14px', fontWeight: 500 }}>
                    {item.title.split(':').map((part, idx, arr) => 
                      idx === 0 && arr.length > 1 ? <span key={idx}>{part}:<br/>{arr[1]}</span> : part
                    )}
                  </td>
                  <td style={{ padding: '20px 24px', color: '#a3a3a3', fontSize: '14px' }}>{item.submitter}</td>
                  <td style={{ padding: '20px 24px' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#1f1f1f', padding: '4px 8px', borderRadius: '4px' }}>
                      <Circle size={8} fill={item.statusColor} color={item.statusColor} />
                      <span style={{ color: '#a3a3a3', fontSize: '12px', fontWeight: 500 }}>{item.status}</span>
                    </div>
                  </td>
                  <td style={{ padding: '20px 24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      {item.priority === 'High' && <ArrowUpSquare size={14} color="#ef4444" />}
                      <span style={{ color: item.priorityColor, fontSize: '13px', fontWeight: 500 }}>{item.priority}</span>
                    </div>
                  </td>
                  <td style={{ padding: '20px 24px', textAlign: 'right', color: '#a3a3a3', fontSize: '13px' }}>
                    {item.time.split(' ').map((p, x) => <span key={x} style={{ display: 'block' }}>{p}</span>)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Recent Activity */}
        <div style={{ background: '#111', border: '1px solid #222', borderRadius: '4px', padding: '24px' }}>
          <h2 style={{ color: '#fff', fontSize: '20px', fontWeight: 600, margin: '0 0 32px 0' }}>Recent Activity</h2>
          <div style={{ display: 'flex', flexDirection: 'column', position: 'relative' }}>
            <div style={{ position: 'absolute', left: '11px', top: '24px', bottom: '24px', width: '2px', background: '#222' }} />
            
            {ACTIVITY.map((act, i) => {
              const [name, ...rest] = act.text.split(' ')
              const restText = rest.join(' ')
              return (
                <div key={i} style={{ display: 'flex', gap: '16px', marginBottom: i < ACTIVITY.length - 1 ? '32px' : 0, position: 'relative' }}>
                  <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#1f1f1f', border: '1px solid #333', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1, flexShrink: 0 }}>
                    <Circle size={8} fill={act.dotColor} color={act.dotColor} />
                  </div>
                  <div>
                    <p style={{ margin: '0 0 4px 0', fontSize: '14px', color: '#fff', lineHeight: 1.5 }}>
                      <span style={{ fontWeight: 600 }}>{name}</span> {restText}
                    </p>
                    <p style={{ margin: 0, fontSize: '12px', color: '#737373' }}>{act.time}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
