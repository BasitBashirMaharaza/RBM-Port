export default function CollectionCounter({entries,selected,onSelect,disabled=false}){
 return <label className='compact-collection-counter'><select disabled={disabled} aria-label='Choose collection item' value={selected} onChange={e=>onSelect(Number(e.target.value))}>{entries.map((entry,i)=><option key={entry.id||entry.title} value={i}>{String(i+1).padStart(2,'0')} / {entries.length} · {entry.title}</option>)}</select><output aria-live='polite'>{String(selected+1).padStart(2,'0')} / {String(entries.length).padStart(2,'0')}</output></label>;
}
