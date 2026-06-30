import { useState } from 'react';

const legends = [
  {
    id: 'sachin',
    name: 'Sachin Tendulkar',
    image: 'https://upload.wikimedia.org/wikipedia/commons/2/25/Sachin_Tendulkar_at_MRF_Promotion_Event.jpg',
    short: 'The "God of Cricket", holds the record for most runs.',
    description: 'Widely regarded as one of the greatest batsmen in the history of cricket. He is the all-time highest run-scorer in both ODI and Test format.',
    achievements: ['100 International Centuries', 'First batsman to score a double century in ODI', 'Most runs in Test and ODI history'],
    stats: { tests: 200, odi: 463, runs: 34357, avg: 53.78 }
  },
  {
    id: 'virat',
    name: 'Virat Kohli',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9b/Virat_Kohli_in_PMO_New_Delhi.jpg/500px-Virat_Kohli_in_PMO_New_Delhi.jpg',
    short: 'Modern-day great known for his aggressive batting.',
    description: 'A modern-day legend, known for his incredible chasing ability, unmatched consistency, and aggressive leadership.',
    achievements: ['Fastest to 12,000 ODI runs', 'Most centuries in ODI run-chases', 'Player of the Tournament in multiple ICC events'],
    stats: { tests: 111, odi: 292, runs: 26000, avg: 53.5 }
  },
  {
    id: 'bradman',
    name: 'Sir Don Bradman',
    image: 'https://upload.wikimedia.org/wikipedia/commons/d/d8/Don_Bradman_1930.jpg',
    short: 'Test batting average of 99.94, greatest of all time.',
    description: 'The iconic Australian cricketer whose Test batting average of 99.94 is cited as the greatest achievement by any sportsman in any major sport.',
    achievements: ['Test average of 99.94', 'Most double centuries in Test cricket (12)', 'Scored 300 runs in a single day of a Test match'],
    stats: { tests: 52, odi: 0, runs: 6996, avg: 99.94 }
  }
];

export default function History() {
  const [selectedLegend, setSelectedLegend] = useState(null);

  return (
    <div className="animate-fade-in">
      <h2 style={{ marginBottom: '2rem' }}>History of Cricket</h2>

      <div className="glass-card" style={{ marginBottom: '3rem' }}>
        <h3 className="text-gradient">Origins</h3>
        <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>
          Cricket is believed to have been invented in South East England during the 16th century. By the 18th century, it had grown to become the national sport of England. The expansion of the British Empire led to cricket being played overseas and by the mid-19th century the first international matches were being held.
        </p>
      </div>

      <h3 style={{ margin: '2rem 0 1rem 0' }}>Legends of the Game</h3>
      <div className="grid-layout">
        {legends.map(legend => (
          <div
            key={legend.id}
            className="glass-card history-card"
            style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', padding: '0', overflow: 'hidden' }}
            onClick={() => setSelectedLegend(legend)}
          >
            <div style={{ height: '250px', width: '100%', overflow: 'hidden', backgroundColor: '#000' }}>
              <img src={legend.image} alt={legend.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div style={{ padding: '1.5rem' }}>
              <h4 className="text-gradient" style={{ margin: '0 0 0.5rem 0', fontSize: '1.2rem' }}>{legend.name}</h4>
              <p style={{ color: 'var(--text-muted)', margin: 0 }}>{legend.short}</p>
            </div>
          </div>
        ))}
      </div>

      {selectedLegend && (
        <div className="modal-overlay" onClick={() => setSelectedLegend(null)}>
          <div className="modal-content animate-fade-in" onClick={e => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.5rem' }}>
              <img src={selectedLegend.image} alt={selectedLegend.name} style={{ width: '150px', height: '150px', objectFit: 'cover', borderRadius: '1rem', border: '2px solid rgba(139, 92, 246, 0.5)' }} />
              <div>
                <h3 className="text-gradient" style={{ fontSize: '2rem', margin: '0 0 0.5rem 0' }}>{selectedLegend.name}</h3>
                <p style={{ color: 'var(--text-muted)', margin: 0 }}>{selectedLegend.description}</p>
              </div>
            </div>

            <h4 style={{ margin: '1.5rem 0 0.5rem 0' }}>Key Achievements</h4>
            <ul style={{ color: 'var(--text-muted)', paddingLeft: '1.5rem' }}>
              {selectedLegend.achievements.map((ach, i) => <li key={i}>{ach}</li>)}
            </ul>

            <h4 style={{ margin: '1.5rem 0 0.5rem 0' }}>Career Stats</h4>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '0.5rem', flex: 1, textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{selectedLegend.stats.tests}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Tests</div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '0.5rem', flex: 1, textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{selectedLegend.stats.odi}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>ODIs</div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '0.5rem', flex: 1, textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{selectedLegend.stats.runs}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Total Runs</div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '0.5rem', flex: 1, textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#3b82f6' }}>{selectedLegend.stats.avg}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Average</div>
              </div>
            </div>

            <button onClick={() => setSelectedLegend(null)} className="btn btn-outline" style={{ width: '100%', marginTop: '2rem' }}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
