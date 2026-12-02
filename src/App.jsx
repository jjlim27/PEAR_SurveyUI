import React, { useState, useEffect, useRef, createContext, useContext } from 'react';
import { createRoot } from 'react-dom/client';
import { createPortal } from 'react-dom';
import glyphs from './icons.json';
import { ROLES, permissions, PATIENTS, TABS, CARDS, INFORMATION, PERSONAL_FIELDS, FORMS, COLLECTIONS, FILTERS, ADD_PATIENT_FIELDS, GUARDIAN_FIELDS, MEDICATIONS, ACTIVITY_TYPES, scheduleFor } from './model';

const AppContext = createContext(null);
const useApp = () => useContext(AppContext);
const asset = (name) => '/assets/' + name;
function Icon({ name, size = 24 }) { return <span aria-hidden="true" className="icon" style={{ fontSize: size }}>{String.fromCodePoint(glyphs[name] || glyphs.information)}</span>; }
function Button({ children, onClick, secondary, danger, className = '', ...rest }) {
  return <button type="button" className={`app-button ${secondary ? 'secondary' : ''} ${danger ? 'danger' : ''} ${className}`} onClick={onClick} {...rest}>{children}</button>;
}
function IconButton({ name, label, onClick, ...rest }) { return <button type="button" className="icon-button" aria-label={label} title={label} onClick={onClick} {...rest}><Icon name={name} /></button>; }
function Tabs({ items, value, onChange }) {
  return <div className="tabs" role="tablist">{items.map((item) => <button type="button" role="tab" aria-selected={value === item} key={item} className={value === item ? 'selected' : ''} onClick={() => onChange(item)}>{item}</button>)}</div>;
}
function Empty({ children = 'No records found' }) { return <div className="empty"><img alt="" src={asset('pear_v2.png')} /><p>{children}</p></div>; }
function BottomSelect({ label, value, options, onChange, className = '' }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef(null), sheet = useRef(null);
  useEffect(() => {
    if (!open) return;
    sheet.current?.querySelector('button')?.focus();
    const key = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); setOpen(false); trigger.current?.focus(); }
      if (e.key === 'Tab') {
        const buttons = [...sheet.current.querySelectorAll('button')];
        if (e.shiftKey && document.activeElement === buttons[0]) { e.preventDefault(); buttons[buttons.length - 1]?.focus(); }
        if (!e.shiftKey && document.activeElement === buttons[buttons.length - 1]) { e.preventDefault(); buttons[0]?.focus(); }
      }
    };
    document.addEventListener('keydown', key, true);
    return () => document.removeEventListener('keydown', key, true);
  }, [open]);
  const close = () => { setOpen(false); trigger.current?.focus(); };
  const target = document.querySelector('.device-screen');
  return <><button type="button" ref={trigger} className={`source-select ${className}`} aria-label={label} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}><span>{value}</span><Icon name="chevron-down" size={19} /></button>
    {open && target && createPortal(<div className="choice-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}><section ref={sheet} className="choice-sheet" role="dialog" aria-modal="true" aria-label={label}><div className="choice-handle" />{options.map((option) => <button type="button" key={option} className={value === option ? 'choice-selected' : ''} onClick={() => { onChange(option); close(); }}>{option}</button>)}</section></div>, target)}</>;
}
function ProfileHeader({ onClick, account = false }) {
  const { patient, role, accountPhoto } = useApp();
  return <button type="button" className={`profile-header ${account ? 'account-profile' : ''}`} onClick={onClick} aria-label={account ? 'View Personal Information' : 'Open patient profile'}>
    <img alt="" src={account ? accountPhoto || asset('placeholder.png') : asset(patient.photo || 'placeholder.png')} /><span><strong>{account ? 'ALEX MORGAN' : patient.preferred}</strong><small>{account ? role : patient.name.toUpperCase()}</small></span>
  </button>;
}
function Field({ spec, values, setValues }) {
  const [rawLabel, type = 'text', options = ''] = spec.split('|');
  const label = rawLabel.replace(/\?$/, '');
  const optional = rawLabel.endsWith('?');
  const id = React.useId();
  const [hidden, setHidden] = useState(false);
  const date = type === 'date' ? values[label] || '2026-12-02' : '2026-12-02';
  const displayDate = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(date + 'T12:00:00')).replace(/ /g, '-').toUpperCase();
  return <div className={`field field-${type}`}><label id={id + '-label'} htmlFor={id}>{label}:{!optional && !['checkbox', 'upload'].includes(type) && <b className="required"> *</b>}</label>
    {type === 'radio' ? <div className="radio-options" role="radiogroup" aria-labelledby={id + '-label'}>{options.split(',').map((o) => <label key={o}>{o}<input type="radio" name={id} value={o} checked={(values[label] ?? options.split(',')[0]) === o} onChange={() => setValues({ ...values, [label]: o })} /></label>)}</div>
      : type === 'checkbox' ? <input id={id} type="checkbox" checked={Boolean(values[label])} onChange={(e) => setValues({ ...values, [label]: e.target.checked })} />
      : type === 'date' ? <div className="centred-date"><span>{displayDate}</span><input id={id} type="date" value={date} onChange={(e) => setValues({ ...values, [label]: e.target.value })} /></div>
      : type === 'sensitive' ? <div className="sensitive-field"><input id={id} type={hidden ? 'password' : 'text'} placeholder={label} value={values[label] || ''} onChange={(e) => setValues({ ...values, [label]: e.target.value })} /><IconButton name={hidden ? 'eye' : 'eye-off'} label={`Toggle ${label} visibility`} onClick={() => setHidden(!hidden)} /></div>
      : type === 'select' ? <BottomSelect label={label} value={values[label] ?? options.split(',')[0]} options={options.split(',')} onChange={(value) => setValues({ ...values, [label]: value })} />
      : type === 'textarea' ? <textarea id={id} value={values[label] || ''} onChange={(e) => setValues({ ...values, [label]: e.target.value })} />
        : type === 'upload' ? <button id={id} type="button" className="upload-placeholder" onClick={() => setValues({ ...values, [label]: !values[label] })}><Icon name="upload" />{values[label] ? 'Photo selected' : 'Select photo'}</button>
          : <input id={id} type={type} autoComplete="off" placeholder={type === 'text' ? label === 'Date of Birth' ? 'DD-MMM-YYYY or 15APR2002' : label : undefined} value={values[label] || ''} onChange={(e) => setValues({ ...values, [label]: e.target.value })} />}
  </div>;
}
function FormFields({ fields, onSubmit, submit = 'SUBMIT', onCancel, initialValues = {} }) {
  const [values, setValues] = useState(initialValues);
  return <form className="fields" onSubmit={(e) => { e.preventDefault(); onSubmit?.(); }} noValidate autoComplete="off">
    {fields.map((spec) => <Field key={spec} spec={spec} values={values} setValues={setValues} />)}
    <div className="form-actions">{onCancel && <Button danger onClick={onCancel}>CANCEL</Button>}<button type="submit" className="app-button">{submit}</button></div>
  </form>;
}
function Table({ headers, children }) { return <div className="table-scroll"><table><thead><tr>{headers.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{children}</tbody></table></div>; }
function FilterRange({ name, draft, setDraft }) {
  const type = name.includes('Time') && !name.includes('Datetime') ? 'time' : 'date';
  return <div className="source-filter-range"><p>{name}</p><div>{['From', 'To'].map((bound, i) => {
    const key = `${name} ${bound}`, value = draft[key] || '';
    const display = !value ? `Select ${type}` : type === 'date' ? new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(value + 'T12:00:00')).replace(/ /g, '-').toUpperCase() : value;
    return <React.Fragment key={bound}>{i === 1 && <span className="source-range-to">To</span>}<label className={`source-filter-picker ${value ? 'has-value' : ''}`}><span>{display}</span><input aria-label={`${name} ${bound}`} type={type} value={value} onChange={(e) => setDraft({ ...draft, [key]: e.target.value })} /></label></React.Fragment>;
  })}</div></div>;
}

function Modal({ state, close }) {
  const { go, show, notice, role, patient, setFilters, filters, setAccountPhoto } = useApp();
  const dialog = useRef(null);
  const collectionFilter = FILTERS[state.context];
  const [sort, setSort] = useState(filters.context === state.context ? filters.sort : collectionFilter?.sort[0] || (state.context === 'medication' ? 'End Date' : 'Full Name'));
  const [draft, setDraft] = useState(filters.context === state.context ? filters : {});
  useEffect(() => {
    const previous = document.activeElement;
    dialog.current?.focus();
    const key = (e) => {
      if (document.querySelector('.choice-backdrop')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') {
        const elements = [...dialog.current.querySelectorAll('button,input,select,textarea,[tabindex="0"]')].filter((n) => !n.disabled);
        const first = elements[0], last = elements[elements.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === dialog.current)) { e.preventDefault(); last?.focus(); }
        if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
    };
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('keydown', key); previous?.focus(); };
  }, []);
  const finish = () => { close(); notice('Prototype only — no data was submitted or saved.'); };
  const context = state.context || 'schedule';
  const sortOptions = collectionFilter?.sort || (context === 'medication' ? ['End Date', 'Medication', 'Medication Time', 'Start Date'] : ['Full Name', 'Preferred Name', 'Patient Start Date']);
  let title = state.title, content;
  if (state.type === 'photoActions') {
    title = 'Edit Profile Picture';
    content = <div className="photo-actions"><label className="photo-change"><Icon name="image" />Change Photo<input type="file" accept="image/*" onChange={(e) => { const file = e.target.files?.[0]; if (file) { setAccountPhoto(URL.createObjectURL(file)); close(); } }} /></label><button type="button" onClick={() => show({ type: 'removePhoto', title: 'Remove Photo' })}><Icon name="delete" />Remove Photo</button></div>;
  } else if (state.type === 'removePhoto') {
    title = 'Remove Photo'; content = <><p>Are you sure you want to remove your profile picture?</p><div className="form-actions"><Button secondary onClick={close}>Cancel</Button><Button danger onClick={() => { setAccountPhoto(null); close(); }}>Remove</Button></div></>;
  } else if (state.type === 'filter') {
    title = 'Sort and Filter';
    const dateFields = collectionFilter?.dates || (context === 'medication' ? ['Medication Time', 'Start Date', 'End Date'] : context === 'patients' ? ['Patient Start Date'] : ['Patient Start Date', 'Activity Time']);
    content = <div className="filter-body"><label>Sort by</label><div className="chips">{sortOptions.map((v) => <button key={v} type="button" className={`chip ${v === sort ? 'active' : ''}`} onClick={() => setSort(v)}>{v}{v === sort ? ' ↑' : ''}</button>)}</div>
      {!collectionFilter && context !== 'medication' && <Field spec={context === 'patients' ? 'Patient Status?|select|Active,All,Inactive' : `Activity Type?|select|${ACTIVITY_TYPES.join(',')}`} values={draft} setValues={setDraft} />}
      {collectionFilter?.condition && <Field spec="Condition?|select|All,Not Recovered,Fully Recovered" values={draft} setValues={setDraft} />}
      {dateFields.map((name) => <FilterRange key={name} name={name} draft={draft} setDraft={setDraft} />)}
      <div className="form-actions"><Button secondary onClick={() => { setDraft({}); setSort(sortOptions[0]); }}>Reset</Button><Button onClick={() => { setFilters({ ...draft, sort, context }); close(); }}>Apply</Button></div></div>;
  } else if (state.type === 'highlights') {
    title = 'Patients Daily Highlights';
    content = <><Highlights /></>;
  } else if (state.type === 'medDetails') {
    title = `Medication Details for ${patient.name.toUpperCase()}`;
    content = <><p className="centered medication-date">{state.date}</p><div className="med-card"><div className="med-main"><Icon name="medical-bag" size={34} /><div><strong>{MEDICATIONS[0].name} ({MEDICATIONS[0].dosage})</strong><small><b>Note:</b> {MEDICATIONS[0].note}</small></div><span>{MEDICATIONS[0].time}</span></div><button className="med-log" type="button" onClick={() => show({ type: 'administer', medication: MEDICATIONS[0] })}>Click to log medicine administration</button></div><button type="button" className="text-link align-right" onClick={() => { close(); go('Medication'); }}>View all medications for {patient.name.toUpperCase()}</button></>;
  } else if (state.type === 'administer') {
    title = role === 'Caregiver' ? 'Confirm medication administration' : 'Not the assigned caregiver';
    content = <><p>{role === 'Caregiver' ? `Patient: ${patient.name}` : `You are not the assigned caregiver for ${patient.name}.`}</p><p>Confirm you still want to administer {(state.medication || MEDICATIONS[0]).name}?</p><div className="form-actions"><Button secondary onClick={close}>CANCEL</Button><Button onClick={() => role === 'Caregiver' ? finish() : show({ type: 'confirmAdministration', medication: state.medication })}>{role === 'Caregiver' ? 'OK' : 'CONTINUE'}</Button></div></>;
  } else if (state.type === 'confirmAdministration') {
    title = 'Confirm medication administration';
    content = <><p>Patient: {patient.name}</p><p>Medication: {(state.medication || MEDICATIONS[0]).name}</p><div className="form-actions"><Button secondary onClick={close}>CANCEL</Button><Button onClick={finish}>OK</Button></div></>;
  } else if (state.type === 'preferences') {
    title = 'Edit Activity Preferences';
    content = <form noValidate onSubmit={(e) => { e.preventDefault(); finish(); }}><fieldset className="preference-radio"><legend>Music Activity</legend>{['Liked', 'Neutral', 'Disliked'].map((label) => <label key={label}><input type="radio" name="preference" value={label} defaultChecked={label === 'Neutral'} />{label}</label>)}</fieldset><div className="form-actions"><Button danger onClick={close}>CANCEL</Button><button type="submit" className="app-button">SUBMIT</button></div></form>;
  } else if (state.type === 'form') {
    content = <FormFields fields={state.fields || FORMS[state.collection] || []} onCancel={close} onSubmit={() => { state.onConfirm?.(); finish(); }} />;
  } else if (state.type === 'generate') {
    title = 'Schedule already exists, continue to generate?';
    content = <div className="form-actions"><Button secondary onClick={close}>NO</Button><Button secondary onClick={() => { close(); notice('Prototype only — no schedule was generated.'); }}>YES</Button></div>;
  } else if (state.type === 'delete') {
    title = 'Confirm Delete'; content = <><p>Are you sure you want to delete this item?</p><div className="form-actions"><Button secondary onClick={close}>Cancel</Button><Button danger onClick={finish}>Delete</Button></div></>;
  } else {
    title = state.title || 'PEAR'; content = <><p>{state.message || 'Prototype only — no data was submitted or saved.'}</p><div className="form-actions"><Button onClick={close}>OK</Button></div></>;
  }
  return <div className={`modal-backdrop ${state.type === 'filter' ? 'compact-modal' : state.type === 'photoActions' ? 'action-sheet' : ''}`} onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
    <section className={`modal ${['form'].includes(state.type) ? 'teal-title' : ''}`} data-modal-type={state.type} ref={dialog} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}>
      <div className="modal-title"><h2>{title}</h2>{!['filter', 'medDetails', 'generate'].includes(state.type) && <IconButton name="close" label="Close dialog" onClick={close} />}</div><div className="modal-content">{content}</div>
    </section>
  </div>;
}

function Login() {
  const { go, setLoggedIn, show } = useApp();
  const [visible, setVisible] = useState(false);
  return <div className="login"><div className="login-card"><img className="pear-logo" src={asset('pear_v2.png')} alt="PEAR" /><h2>PEAR</h2><form noValidate autoComplete="off" onSubmit={(e) => { e.preventDefault(); setLoggedIn(true); go('dashboard', true); show({ type: 'highlights' }); }}>
    <label className="login-input"><Icon name="account" size={18} /><input aria-label="Email" placeholder="Email" type="text" autoComplete="off" /></label>
    <label className="login-input"><Icon name="lock" size={18} /><input aria-label="Password" placeholder="Password" type={visible ? 'text' : 'password'} autoComplete="off" /><IconButton name={visible ? 'eye-off' : 'eye'} label="Toggle password visibility" onClick={() => setVisible(!visible)} /></label>
    <button type="submit" className="app-button login-submit">LOGIN</button>
  </form><button className="forgot" type="button" onClick={() => go('Reset Password')}>Forgot Password?</button></div></div>;
}
function ResetPassword() {
  const { show, back, role } = useApp();
  return <div className="reset-form"><FormFields initialValues={{ Role: role }} fields={['NRIC', 'Email|email', 'Date of Birth', `Role|select|${ROLES.join(',')}`]} submit="RESET" onSubmit={() => show({ title: 'Reset Password', message: 'Prototype only — no reset email was sent.' })} /><button className="text-link" onClick={back}>Back to Login</button></div>;
}
function SearchBar({ query, onQuery, context, count, table, toggleTable }) {
  const { filters, show } = useApp();
  const [searchField, setSearchField] = useState('Full Name');
  return <div className="search-filter"><div className="search-row"><label className="search-input"><Icon name="magnify" size={18} /><input aria-label={`Search ${context}`} placeholder={context === 'medication' ? 'Search by Medication' : 'Search'} value={query} onChange={(e) => onQuery(e.target.value)} /></label>
    {context !== 'medication' && <BottomSelect label="Search field" className="search-mode" value={searchField} options={['Full Name', 'Preferred Name']} onChange={setSearchField} />}
    <IconButton name="filter-variant" label={`Sort and filter ${context}`} onClick={() => show({ type: 'filter', context })} />
    {toggleTable && <IconButton name={table ? 'view-list' : 'table'} label={table ? 'Show list view' : 'Show table view'} onClick={toggleTable} />}
  </div><div className="count-row">No. of {context === 'medication' ? 'medications' : 'patients'}: {count}<span className="chip active">Sort by: {filters.context === context ? filters.sort : context === 'medication' ? 'End Date' : 'Full Name'} ↑</span>{context === 'patients' && <span className="chip active">Patient Status: {filters.context === context ? filters['Patient Status'] || 'Active' : 'Active'}</span>}</div></div>;
}
function PatientViews({ value, setValue }) { return <Tabs items={['My Patients', 'All Patients']} value={value} onChange={setValue} />; }
function DateNavigation({ date, setDate }) {
  const change = (days) => { const d = new Date(date + 'T12:00:00'); d.setDate(d.getDate() + days); setDate(d.toISOString().slice(0, 10)); };
  const displayDate = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(date + 'T12:00:00')).replace(/ /g, '-').toUpperCase();
  return <div className="date-nav"><IconButton name="chevron-left" label="Previous date" onClick={() => change(-1)} /><label className="date-display"><span>{displayDate}</span><input aria-label="Schedule date" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label><IconButton name="chevron-right" label="Next date" onClick={() => change(1)} /></div>;
}
function FavouriteToggle({ only, setOnly }) { return <button className={`favourites ${only ? 'enabled' : ''}`} type="button" onClick={() => setOnly(!only)} aria-pressed={only}>★ ★ Favourites only</button>; }
function Dashboard({ individual = false }) {
  const { patient, setPatient, go, show, favourites, filters } = useApp();
  const [view, setView] = useState('My Patients'), [query, setQuery] = useState(''), [only, setOnly] = useState(false), [date, setDate] = useState('2026-12-02');
  const entries = PATIENTS.filter((p, i) => (!individual || p.id === patient.id) && (individual || view !== 'My Patients' || i < 8) && p.name.toLowerCase().includes(query.toLowerCase()) && (!only || favourites.includes(p.id)));
  const filteredOut = (filters.context === 'schedule' && filters['Patient Start Date From'] && filters['Patient Start Date From'] > date);
  const activeType = filters.context === 'schedule' ? filters['Activity Type'] : 'All';
  return <><PatientViews value={view} setValue={setView} /><SearchBar query={query} onQuery={setQuery} context="schedule" count={filteredOut ? 0 : entries.length} /><DateNavigation date={date} setDate={setDate} /><FavouriteToggle only={only} setOnly={setOnly} />
    {(!entries.length || filteredOut) ? <Empty>No patients found</Empty> : <div className="schedule-scroll"><div className="schedule-grid">{entries.map((p) => <div className="schedule-row" key={p.id}>
      <button type="button" className="schedule-patient" onClick={() => { setPatient(p); go('Patient Profile'); }}><img src={asset(p.photo || 'placeholder.png')} alt="" /><strong>{p.preferred}</strong>{view === 'All Patients' && <small>Caregiver: {p.caregiver}</small>}</button>
      {scheduleFor(PATIENTS.indexOf(p), date).map((activity, i) => <div className={`activity ${activity.pale ? 'pale' : ''} ${activeType && activeType !== 'All' && activeType !== activity.title ? 'activity-filtered' : ''}`} key={i}>
        <button type="button" onClick={() => { setPatient(p); if (activity.title === 'Vital Check') go('Vital'); else show({ title: activity.title, message: `${p.preferred} · ${activity.start}–${activity.end}` }); }}><strong>{activity.title}</strong><small>{activity.start}–{activity.end}</small></button>
        {activity.medication && <button type="button" className="see-medication" onClick={() => { setPatient(p); show({ type: 'medDetails', date }); }}>See medication →</button>}
      </div>)}
    </div>)}</div></div>}
    <div className="schedule-shortcuts"><IconButton name="chevron-up" label="Scroll to top" onClick={(e) => document.querySelector('.screen-content')?.scrollTo({ top: 0, behavior: 'smooth' })} /><IconButton name="home" label="Today" onClick={() => setDate('2026-12-02')} /></div>
  </>;
}
function Patients() {
  const { favourites, setFavourites, go, setPatient, filters } = useApp();
  const [view, setView] = useState('My Patients'), [query, setQuery] = useState(''), [only, setOnly] = useState(false);
  const entries = PATIENTS.filter((p, i) => (view !== 'My Patients' || i < 8) && p.name.toLowerCase().includes(query.toLowerCase()) && (!only || favourites.includes(p.id)) && !(filters.context === 'patients' && filters['Patient Status'] === 'Inactive'));
  return <><PatientViews value={view} setValue={setView} /><SearchBar query={query} onQuery={setQuery} context="patients" count={entries.length} /><FavouriteToggle only={only} setOnly={setOnly} />
    {entries.length ? <div className="patient-list">{entries.map((p) => <div className="patient-row" key={p.id}><button type="button" className="patient-person" onClick={() => { setPatient(p); go('Patient Profile'); }}><img src={asset(p.photo || 'placeholder.png')} alt="" /><span><strong>{p.name.toUpperCase()}</strong><small>{p.preferred}</small></span></button><button type="button" aria-label={`Favourite ${p.name}`} aria-pressed={favourites.includes(p.id)} className="icon-button favourite-star" onClick={() => setFavourites(favourites.includes(p.id) ? favourites.filter((id) => id !== p.id) : [...favourites, p.id])}><Icon name={favourites.includes(p.id) ? 'star' : 'star-outline'} /></button></div>)}</div> : <Empty>No patients found</Empty>}
    <div className="patient-shortcuts"><IconButton name="chevron-up" label="Scroll to top" onClick={() => document.querySelector('.screen-content')?.scrollTo({ top: 0, behavior: 'smooth' })} /><button className="floating-add" type="button" aria-label="Add Patient" onClick={() => go('Add Patient')}><Icon name="account-plus" /></button></div>
  </>;
}
function Highlights() {
  const [query, setQuery] = useState(''), [kind, setKind] = useState('All');
  return <div className="daily-highlights"><div className="highlight-controls"><label className="search-input"><Icon name="magnify" size={15}/><input aria-label="Search highlights" placeholder="Search" value={query} onChange={e=>setQuery(e.target.value)}/></label><BottomSelect label="Highlight type" value={kind} options={['All','Medication']} onChange={setKind}/></div>{PATIENTS.slice(0,2).filter(p=>p.name.toLowerCase().includes(query.toLowerCase())).map((p,i)=><article className="highlight-record" key={p.id}><div><img src={asset(p.photo || 'placeholder.png')} alt=""/><strong>{p.preferred}</strong></div><p><Icon name="pill" size={14}/>Medication: {MEDICATIONS[i].name} {MEDICATIONS[i].dosage} {MEDICATIONS[i].note}</p></article>)}</div>;
}
function patientInfoRows(name, p) {
  if(name==='Patient Information') return [['First Name',p.name.split(' ')[0].toUpperCase()],['Last Name',p.name.split(' ')[1].toUpperCase()],['NRIC','*****000A'],['DOB','03-NOV-1960'],['Gender','FEMALE'],['Address','18 Example Road, Singapore'],['Home Number','61234567'],['Mobile Number','81234567'],['Temp. Address','Not available'],['Start Date','03-NOV-2025'],['End Date','-'],['Respite Care','YES'],['Privacy Level','Medium']];
  if(name==='Patient Preferences') return [['Preferred Name',p.preferred],['Preferred Language','English']];
  if(name==='Guardian(s) Information') return [['Guardian Role','Primary guardian'],['Guardian Name','Jamie Morgan'],['Preferred Name','JAMIE'],['NRIC','*****001B'],["Patient’s",'Child'],['Contact Number','82345678'],['Address','18 Example Road, Singapore'],['Email','jamie@example.com']];
  return ['Live With','Education','Occupation','Religion','Pet','Diet','Exercise','Sexually Active','Drug Use','Caffeine Use','Alcohol Use','Tobacco Use','Secondhand Smoker'].map((label,i)=>[label,['Spouse','Vocational','Chef/Cook','Not available','Dog','Diabetic','NO','NO','YES','NO','YES','NO','NO'][i]]);
}
function WeeklySchedule() {
  const {go,show}=useApp();
  const days=['Mon, 30/11/2026','Tues, 01/12/2026','Wed, 02/12/2026','Thurs, 03/12/2026','Fri, 04/12/2026'];
  return <div className="weekly-schedule"><ProfileHeader onClick={()=>go('Patient Profile')}/><div className="weekly-toolbar"><IconButton name="filter-variant" label="Filter schedule" onClick={()=>show({type:'filter',context:'schedule'})}/></div><div className="weekly-scroll"><div className="weekly-columns">{days.map((day,d)=><section key={day}><h3>{day}</h3>{scheduleFor(d,'2026-12-02').map((a,i)=><button className={'weekly-activity '+(d>2?'upcoming':'')} type="button" key={i} onClick={()=>show({title:a.title,message:a.start+'–'+a.end})}><strong>{a.title}</strong><small>{a.start}–{a.end}</small></button>)}</section>)}</div></div></div>;
}
function AlbumList() {
 const {go,show}=useApp(); const [query,setQuery]=useState('');
 const albums=['Activity','Family','Food','Friends','Holiday'].filter(a=>a.toLowerCase().includes(query.toLowerCase()));
 return <div className="album-list-screen"><ProfileHeader onClick={()=>go('Patient Profile')}/><div className="album-search"><label className="search-input"><Icon name="magnify" size={16}/><input aria-label="Search by Album Name" placeholder="Search by Album Name" value={query} onChange={e=>setQuery(e.target.value)}/></label><IconButton name="filter-variant" label="Filter albums" onClick={()=>show({type:'filter',context:'Photo Album'})}/></div><div className="count-row">No. of albums: {albums.length}<span className="chip active">Sort by: Album Name ↑</span></div><div className="source-album-grid">{albums.map(name=><button type="button" key={name} onClick={()=>go('Album Photos')}><div className="album-cover"><img src={asset('album_placeholder.png')} alt=""/></div><span><strong>{name}</strong> <small>(No photos)</small></span></button>)}</div></div>;
}

const originalProfileGlyphs = {"Medication":{"family":"FontAwesome5Free-Solid","code":62596},"Prescriptions":{"family":"FontAwesome5Free-Solid","code":62597},"Problem Log":{"family":"FontAwesome5Free-Solid","code":61553},"Schedule":{"family":"FontAwesome5Free-Solid","code":63364},"Photo Album":{"family":"MaterialIcons","code":57937},"Doctor Note":{"family":"FontAwesome5Free-Solid","code":62593}};
function OriginalProfileIcon({label,name}) {
 const glyph=originalProfileGlyphs[label];
 return glyph?<span aria-hidden="true" className="original-profile-icon" style={{fontFamily:glyph.family}}>{String.fromCodePoint(glyph.code)}</span>:<Icon name={name}/>;
}
function PatientProfile() {
  const { go, access, show, patient } = useApp();
  return <div className="patient-profile-screen"><div className="patient-banner"><img src={asset(patient.photo || 'placeholder.png')} alt="" /><div><strong>{patient.preferred}</strong><em>FEMALE</em><span>Not to tell</span></div><div><small>NRIC NO.</small><strong>*****000A</strong><small>DATE OF BIRTH</small><strong>03-NOV-1960</strong></div><div><small>AGE</small><strong>66</strong><small>Mobile Number</small><strong>81234567</strong></div></div><div className="profile-cards">{[CARDS.slice(0,4),CARDS.slice(4,8),CARDS.slice(8,13),CARDS.slice(13)].map((row,rowIndex)=><div className={'original-profile-row original-profile-row-'+rowIndex} key={rowIndex}>{row.filter(([, , permission]) => !permission || access[permission]).map(([label, icon]) => <button type="button" data-card={label} key={label} onClick={() => go(label)}><OriginalProfileIcon label={label} name={icon}/><span>{label}</span></button>)}</div>)}</div>
    <div className="information-accordions">{Object.entries(INFORMATION).map(([name, fields]) => <details key={name}><summary>{name}<Icon name="chevron-down" /></summary><div className="info-card"><div className="info-card-title"><h3>{name}</h3><Button onClick={() => go('Edit ' + name)}>EDIT</Button></div><dl>{patientInfoRows(name, patient).map(([label, value]) => <React.Fragment key={label}><dt>{label}</dt><dd>{value}</dd></React.Fragment>)}</dl></div></details>)}</div>
  </div>;
}
function Medication() {
  const { go, show, filters } = useApp();
  const [query, setQuery] = useState(''), [table, setTable] = useState(false);
  const medications = MEDICATIONS.filter((m) => m.name.toLowerCase().includes(query.toLowerCase()));
  const edit = () => show({ type: 'form', collection: 'Medication', title: 'EDIT MEDICATION' });
  const del = () => show({ type: 'delete' });
  const log = (medication) => show({ type: 'administer', medication });
  return <div className="medication-screen"><ProfileHeader onClick={() => go('Patient Profile')} /><SearchBar query={query} onQuery={setQuery} context="medication" count={medications.length} table={table} toggleTable={() => setTable(!table)} />
    {!medications.length ? <Empty>No medications found</Empty> : table ? <><Table headers={['Prescription Name', 'Prescription Dosage', 'Prescription Time', 'Prescription Note', 'Prescription Start Date', 'Prescription End Date', 'Log medication administration', 'Actions']}>{medications.map((m) => <tr key={m.id}><td>{m.name}</td><td>{m.dosage}</td><td>{m.time}</td><td>{m.note}</td><td>{m.start}</td><td>{m.end}</td><td><Button onClick={() => log(m)}>Log</Button></td><td><IconButton name="pencil" label={`Edit ${m.name}`} onClick={edit} /><IconButton name="delete" label={`Delete ${m.name}`} onClick={del} /></td></tr>)}</Table><p className="table-note">Note: To include extra patient medication information, please contact system administrator.</p></>
      : <div className="med-list">{medications.map((m) => <article key={m.id} className={`med-card ${m.active ? '' : 'med-ended'}`}><div className="med-main"><Icon name="medical-bag" size={36} /><div><strong>{m.name} ({m.dosage})</strong><small><b>Remarks:</b> {m.remarks}</small><small><b>Note:</b> {m.note}</small><small><b>Start Date:</b> {m.start}</small><small><b>End Date:</b> {m.end}</small></div><span>{m.time}</span></div><button type="button" className="med-log" disabled={!m.active} onClick={() => log(m)}>{m.active ? 'Click to log medicine administration' : 'Cannot administer today'}</button>{m.active && <div className="item-actions"><IconButton name="pencil" label={`Edit ${m.name}`} onClick={edit} /><IconButton name="delete" label={`Delete ${m.name}`} onClick={del} /></div>}</article>)}</div>}
    <div className="bottom-action"><Button onClick={() => show({ type: 'form', collection: 'Medication', title: 'ADD MEDICATION' })}><Icon name="plus" size={18} /> ADD MEDICATION</Button></div>
  </div>;
}
function DoctorNotes() {
  const { go, show, filters } = useApp();
  const [query, setQuery] = useState(''), [table, setTable] = useState(false);
  const ascending = filters.context === "Doctor's Note" && filters.ascending === true;
  const records = [
    {id:'note-1',doctor:'-',remarks:'Reviewed care plan.',date:'2026-08-21',display:'21-AUG-2026'},
    {id:'note-2',doctor:'-',remarks:'Continue routine monitoring.',date:'2026-08-21',display:'21-AUG-2026'},
    {id:'note-3',doctor:'-',remarks:'Patient is comfortable today.',date:'2026-01-14',display:'14-JAN-2026'}
  ].filter(n => (n.date+' '+n.display).toLowerCase().includes(query.toLowerCase()) && (filters.context !== "Doctor's Note" || ((!filters['Created Datetime From'] || n.date >= filters['Created Datetime From']) && (!filters['Created Datetime To'] || n.date <= filters['Created Datetime To'])))).sort((a,b)=>ascending?a.date.localeCompare(b.date):b.date.localeCompare(a.date));
  return <div className="doctor-note-screen"><ProfileHeader onClick={()=>go('Patient Profile')}/>
    <div className="doctor-note-search"><label className="search-input"><Icon name="magnify" size={15}/><input aria-label="Search by Created Datetime" placeholder="Search by Created Datetime" value={query} onChange={e=>setQuery(e.target.value)}/></label><IconButton name="filter-variant" label="Sort and filter notes" onClick={()=>show({type:'filter',context:"Doctor's Note"})}/><IconButton name={table?'view-list':'table'} label={table?'Show note cards':'Show note table'} onClick={()=>setTable(!table)}/></div>
    <div className="count-row">No. of Note: {records.length}<span className="chip active">Sort by: Created Datetime {ascending?'↑':'↓'}</span></div>
    {!records.length?<Empty>No notes found</Empty>:table?<Table headers={['Doctor','Remarks','Created Datetime']}>{records.map(n=><tr key={n.id}><td>{n.doctor}</td><td>{n.remarks}</td><td>{n.display}</td></tr>)}</Table>:<div className="doctor-note-list">{records.map(n=><div className="doctor-note-row" key={n.id}><article><OriginalProfileIcon label="Doctor Note"/><div><p><b>Doctor:</b> {n.doctor}</p><p><b>Remarks:</b> {n.remarks}</p><p><b>Created:</b> {n.display}</p></div></article></div>)}</div>}
  </div>;
}

function Collection({ name }) {
  const { go, show, notice } = useApp();
  const [query, setQuery] = useState(''), [table, setTable] = useState(false);
  const headers = COLLECTIONS[name] || ['Date', 'Details'];
  const canAdd = Boolean(FORMS[name]);
  return <><ProfileHeader onClick={() => go('Patient Profile')} />
    <div className="collection-toolbar"><label className="search-input"><Icon name="magnify" size={18} /><input placeholder="Search" aria-label={`Search ${name}`} value={query} onChange={(e) => setQuery(e.target.value)} /></label><IconButton name="filter-variant" label={`Filter ${name}`} onClick={() => show({ type: 'filter', context: name })} /><IconButton name={table ? 'view-list' : 'table'} label={table ? 'Show list view' : 'Show table view'} onClick={() => setTable(!table)} /></div>
    {(table || ['Activity Routine', 'Activity Overview', 'Activity Preference'].includes(name)) && <Table headers={headers}><tr><td colSpan={headers.length} className="table-empty">No records found</td></tr></Table>}
    {!table && !['Activity Routine', 'Activity Overview', 'Activity Preference'].includes(name) && <Empty>No {name.toLowerCase()} records found</Empty>}
    {canAdd && <div className="bottom-action"><Button onClick={() => show({ type: 'form', collection: name, title: `ADD ${name.toUpperCase()}` })}><Icon name="plus" size={18} /> ADD {name === 'Prescriptions' ? 'PRESCRIPTION' : name.toUpperCase()}</Button></div>}
  </>;
}
function InformationScreen({ name }) {
  const { go, patient } = useApp();
  return <div className="info-card"><div className="info-card-title"><h3>{name}</h3><Button onClick={() => go('Edit ' + name)}>EDIT</Button></div><dl>{patientInfoRows(name, patient).map(([label,value]) => <React.Fragment key={label}><dt>{label}</dt><dd>{value}</dd></React.Fragment>)}</dl></div>;
}
function EditInformation({ name }) {
  const { back, notice } = useApp();
  return <FormFields fields={INFORMATION[name] || []} submit="SAVE" onCancel={back} onSubmit={() => { back(); notice('Prototype only — no data was submitted or saved.'); }} />;
}
function PhotoPicker({ value, onChange, text = 'Upload a Profile Picture' }) {
  const input = useRef(null);
  return <div className="source-photo-picker"><button type="button" aria-label={text} onClick={() => input.current?.click()}><img src={value || asset('placeholder.png')} alt="Profile" /></button><span>{text}</span><input ref={input} type="file" accept="image/*" hidden onChange={(e) => { const file = e.target.files?.[0]; if (file) onChange(URL.createObjectURL(file)); }} /></div>;
}
function AddPatient() {
  const { back, notice } = useApp();
  const [step, setStep] = useState(0), [extraGuardian, setExtraGuardian] = useState(false);
  const [patientValues, setPatientValues] = useState({ 'Respite Care': 'No' });
  const [guardianValues, setGuardianValues] = useState({});
  const [secondValues, setSecondValues] = useState({});
  const [photo, setPhoto] = useState('');
  const next = () => { setStep(1); document.querySelector('.screen-content')?.scrollTo(0, 0); };
  return <div className="source-add-patient"><div className="source-progress" role="progressbar" aria-label="Add Patient progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={step ? 100 : 50}><span style={{ width: step ? '100%' : '50%' }} /></div>
    <form className="fields source-patient-form" noValidate autoComplete="off" onSubmit={(e) => { e.preventDefault(); if (!step) next(); else { back(); notice('Prototype only — no patient was created.'); } }}>
      <h3>{step ? 'Guardian Information' : 'Patient Information'}</h3>
      {!step ? <><PhotoPicker value={photo} onChange={setPhoto} />{ADD_PATIENT_FIELDS.map((f) => <Field key={f} spec={f} values={patientValues} setValues={setPatientValues} />)}<Field spec="Check this box to specify End Date?|checkbox" values={patientValues} setValues={setPatientValues} />{patientValues['Check this box to specify End Date'] && <Field spec="End Date?|date" values={patientValues} setValues={setPatientValues} />}</>
      : <><h4>Guardian 1</h4>{GUARDIAN_FIELDS.map((f) => <Field key={f} spec={f} values={guardianValues} setValues={setGuardianValues} />)}<Field spec="Check this box to specify Guardian wants to log in?|checkbox" values={guardianValues} setValues={setGuardianValues} />{guardianValues['Check this box to specify Guardian wants to log in'] && <Field spec="Email|email" values={guardianValues} setValues={setGuardianValues} />}{extraGuardian && <><h4>Guardian 2</h4>{GUARDIAN_FIELDS.map((f) => <Field key={f} spec={f} values={secondValues} setValues={setSecondValues} />)}<Field spec="Check this box to specify Guardian wants to log in?|checkbox" values={secondValues} setValues={setSecondValues} />{secondValues['Check this box to specify Guardian wants to log in'] && <Field spec="Email|email" values={secondValues} setValues={setSecondValues} />}</>}</>}
      <div className="source-wizard-actions">{step === 1 && <><Button className="round-step" aria-label="Previous page" onClick={() => { setStep(0); document.querySelector('.screen-content')?.scrollTo(0, 0); }}><Icon name="chevron-left" /></Button><Button secondary className="secondary-guardian" onClick={() => setExtraGuardian(!extraGuardian)}>{extraGuardian ? '− Remove Secondary Guardian' : '+ Add Secondary Guardian'}</Button></>}<button type="submit" className={'app-button ' + (!step ? 'round-step' : '')} aria-label={step ? 'Submit patient' : 'Next page'}>{step ? 'SUBMIT' : <Icon name="chevron-right" />}</button></div>
    </form></div>;
}
function AccountPhoto() {
  const { accountPhoto, setAccountPhoto, show } = useApp();
  return <div className="account-photo-screen"><img src={accountPhoto || asset('placeholder.png')} alt="Profile photo" /><Button onClick={() => show({ type: 'photoActions' })}><Icon name="pencil" size={18} />Edit Profile Picture</Button></div>;
}
function ActivityOverview() {
  const { go, show, access } = useApp();
  const activities = Array.from({ length:25 }, (_,i) => ['Vital Check AM','tablet game','tee break','Simple exercise PM','Music Listening'][i%5]);
  return <div className="activity-overview"><ProfileHeader onClick={() => go('Patient Profile')} />
    <p className="overview-intro">Condensed view of preferences, doctor recommendations, and exclusions (aligned with web patient activity tabs). Caregivers can update preferences; supervisors can add dated exclusions. Recommendations stay read-only on mobile.</p>
    <Button className="overview-action" onClick={() => show({ title:'Current-week ad hoc changes', message:'No ad hoc changes this week.' })}>Current-week ad hoc changes</Button>
    {access.managePreferences && <Button className="overview-action" onClick={() => go('Activity Preference')}><Icon name="pencil" size={16} />Manage Preferences</Button>}
    {access.config && <Button className="overview-action" onClick={() => show({type:'form',title:'Activity Exclusion',fields:['Activity|select|Vital Check AM,Music Listening','Start Date|date','End Date|date']})}><Icon name="plus" size={16} />Add Exclusion</Button>}
    <section className="overview-section"><h3>Preferences<span>25</span></h3>{activities.map((name,i) => <div className="preference-record" key={i}><strong>{name}</strong><span className={'preference-tag tag-'+i%3}>{['Neutral','Like','Dislike'][i%3]}</span></div>)}</section>
    {['Doctor Recommendations','Exclusions'].map(name => <section className="overview-section" key={name}><h3>{name}<span>0</span></h3><p>No records found</p></section>)}
  </div>;
}
function ActivityPreferences() {
  const { show, go, access } = useApp();
  const [query, setQuery] = useState('');
  return <><ProfileHeader onClick={() => go('Patient Profile')} /><div className="collection-toolbar"><label className="search-input"><Icon name="magnify" size={18} /><input placeholder="Search" aria-label="Search activities" value={query} onChange={(e) => setQuery(e.target.value)} /></label></div>
    {['Liked Activities', 'Neutral Activities', 'Disliked Activities'].map((name) => <section className="preference-section" key={name}><h3>{name}</h3><span>No activities</span></section>)}
    {access.managePreferences && <div className="bottom-action"><Button onClick={() => show({ type: 'preferences' })}><Icon name="pencil" size={18} />Edit Activity Preference</Button></div>}
  </>;
}
function Photos({ holiday = false }) {
  if (!holiday) return <AlbumList />;
  return <HolidayList />;
}
function HolidayList() {
  const holiday = true;
  const { go, show } = useApp();
  const [layout, setLayout] = useState(false);
  return <><ProfileHeader onClick={() => go('Patient Profile')} /><div className="collection-toolbar"><h3>{holiday ? 'Holiday' : 'Photo Albums'}</h3><IconButton name={layout ? 'view-list' : 'table'} label="Switch photo layout" onClick={() => setLayout(!layout)} /></div>
    <button type="button" className={`album ${layout ? 'album-grid' : ''}`} onClick={() => go(holiday ? 'Holiday Photos' : 'Album Photos')}><img src={asset('album_placeholder.png')} alt="" /><span>{holiday ? 'Auckland Visit' : 'Centre Activities'}</span></button>
    <div className="bottom-action"><Button onClick={() => show({ type: 'form', collection: holiday ? 'Holiday' : 'Photo Album', title: holiday ? 'ADD HOLIDAY' : 'ADD PHOTO' })}>{holiday ? '+ ADD HOLIDAY' : '+ ADD PHOTO'}</Button></div>
  </>;
}
function PhotoGrid() {
  const { go } = useApp();
  return <div className="photo-grid"><button type="button" onClick={() => go('View Photo')}><img src={asset('album_placeholder.png')} alt="Album cover" /></button></div>;
}
function Config() {
  const { access, show } = useApp();
  return access.config ? <div className="config"><details open><summary>Generate Schedule<Icon name="chevron-down" /></summary>{['This Week', 'Next week', '2 Weeks later'].map((week, i) => <button className="config-row" type="button" key={week} onClick={() => show({ type: 'generate' })}><Icon name="calendar" size={36} /><span>{week} ({['29-NOV-2026 to 05-DEC-2026', '06-DEC-2026 to 12-DEC-2026', '13-DEC-2026 to 19-DEC-2026'][i]})</span></button>)}</details><details><summary>Others<Icon name="chevron-down" /></summary></details></div>
    : <div className="restricted">Only Supervisor role may access this feature</div>;
}
function Account() {
  const { go, setLoggedIn } = useApp();
  return <><ProfileHeader account onClick={() => go('View Personal Information')} /><div className="account-menu"><MenuRow label="Settings" icon="cog-outline" onClick={() => go('Settings')} /><MenuRow label="About" icon="information" onClick={() => go('About')} /><Button danger onClick={() => { setLoggedIn(false); go('Login', true); }}>LOGOUT</Button></div></>;
}
function MenuRow({ label, icon, onClick }) { return <button type="button" className="menu-row" onClick={onClick}><Icon name={icon} size={34} /><span>{label}</span></button>; }
function EditAccountInformation() {
  const { role, back, notice } = useApp();
  const [values, setValues] = useState({});
  const data = { 'Preferred Name': 'ALEX', 'Contact Number': '81234567', 'First Name': 'Alex', 'Last Name': 'Morgan', Role: role, NRIC: '*****000A', Gender: 'Not available', DOB: 'Not available', Email: 'alex@example.com', Address: 'Not available' };
  return <form className="edit-account-screen" onSubmit={(e) => { e.preventDefault(); back(); notice('Prototype only — no data was submitted or saved.'); }}>
    {['Preferred Name', 'Contact No.'].map((spec) => <Field key={spec} spec={spec} values={values} setValues={setValues} />)}
    <div className="info-card"><dl>{Object.entries(data).map(([name, value]) => <React.Fragment key={name}><dt>{name}</dt><dd>{value}</dd></React.Fragment>)}</dl></div>
    <p className="account-admin-note">Note: To edit other information, please contact system administrator.</p>
    <button className="app-button account-save" type="submit" disabled={!values['Preferred Name']?.trim() || !values['Contact No.']?.trim()}>SAVE</button>
  </form>;
}
function AccountInformation() {
  const { go, role, accountPhoto } = useApp();
  const fields = ['Preferred Name', 'Contact Number', 'First Name', 'Last Name', 'Role', 'NRIC', 'Gender', 'DOB', 'Email', 'Address'];
  return <div className="personal-information-screen"><div className="personal-information-photo"><button type="button" aria-label="Edit Profile Photo" onClick={() => go('Edit Profile Photo')}><img src={accountPhoto || asset('placeholder.png')} alt="Profile" /></button><button type="button" className="photo-camera-badge" aria-label="Change profile photo" onClick={() => go('Edit Profile Photo')}><Icon name="image" size={16} /></button></div><div className="info-card"><div className="info-card-title"><h3>Personal Information</h3><Button onClick={() => go('Edit Personal Information')}>EDIT</Button></div><dl>{fields.map((name) => <React.Fragment key={name}><dt>{name}</dt><dd>{name === 'Role' ? role : name === 'Preferred Name' ? 'ALEX' : '—'}</dd></React.Fragment>)}</dl></div></div>;
}
function Notifications() {
  return <div className="notifications-unavailable"><p>Oops! Notification screen is still in progress.</p></div>;
}
function Content({ screen }) {
  const { go, back, show, notice, access } = useApp();
  if (screen === 'Login') return <Login />;
  if (screen === 'Reset Password') return <ResetPassword />;
  if (screen === 'dashboard') return <Dashboard />;
  if (screen === 'patients') return <Patients />;
  if (screen === 'Patient Profile') return <PatientProfile />;
  if (screen === 'Add Patient') return <AddPatient />;
  if (screen === 'Medication') return <Medication />;
  if (screen === "Doctor's Note") return <DoctorNotes />;
  if (screen === 'Activity Overview') return <ActivityOverview />;
  if (screen === 'Activity Preference') return <ActivityPreferences />;
  if (screen === 'Schedule') return <WeeklySchedule />;
  if (screen === 'Photo Album' || screen === 'Holiday') return <Photos holiday={screen === 'Holiday'} />;
  if (screen === 'Album Photos' || screen === 'Holiday Photos') return <PhotoGrid />;
  if (screen === 'View Photo') return <div className="photo-view"><img src={asset('album_placeholder.png')} alt="Album cover" /></div>;
  if (screen === 'config') return <Config />;
  if (screen === 'account') return <Account />;
  if (screen === 'View Personal Information') return <AccountInformation />;
  if (screen === 'Edit Personal Information') return <EditAccountInformation />;
  if (screen === 'Edit Profile Photo') return <AccountPhoto />;
  if (screen === 'Settings') return <MenuRow label="Change Password" icon="key" onClick={() => go('Change Password')} />;
  if (screen === 'Change Password') return <FormFields fields={['Current Password|password', 'New Password|password', 'Confirm New Password|password']} submit="CONFIRM" onSubmit={() => show({ title: 'Change Password', message: 'Prototype only — no password was changed.' })} />;
  if (screen === 'About') return <div className="about"><img src={asset('pear_v2.png')} alt="PEAR" /><p>You have downloaded the latest<br />version of PEAR.</p><p>Version: 1.0.0</p><p>Build Date: 22 March 2025</p></div>;
  if (screen === 'notifications') return <Notifications />;
  if (screen === 'Notification Approval Request') return <Notifications />;
  if (INFORMATION[screen]) return <InformationScreen name={screen} />;
  if (screen.startsWith('Edit ') && INFORMATION[screen.slice(5)]) return <EditInformation name={screen.slice(5)} />;
  const card = CARDS.find(([label]) => label === screen);
  if (card && (!card[2] || access[card[2]])) return <Collection name={screen} />;
  return <Empty>No records found</Empty>;
}

function App() {
  const [role, setRole] = useState('Supervisor'), [loggedIn, setLoggedIn] = useState(false);
  const [stack, setStack] = useState(['Login']), [activeTab, setActiveTab] = useState('dashboard');
  const [patient, setPatient] = useState(PATIENTS[0]), [modal, setModal] = useState(null);
  const [accountPhoto, setAccountPhoto] = useState(asset('account-photo.jpg'));
  const [favourites, setFavourites] = useState([]), [filters, setFilters] = useState({}), [toast, setToast] = useState('');
  const screen = stack[stack.length - 1], scroller = useRef(null);
  const access = permissions(role);
  const go = (next, replace = false) => { setModal(null); setStack((s) => replace ? [next] : [...s, next]); };
  const back = () => { if (modal) setModal(null); else setStack((s) => s.length > 1 ? s.slice(0, -1) : s); };
  const selectTab = (tab) => { setActiveTab(tab); setFilters({}); go(tab, true); };
  const changeRole = (next) => { setRole(next); setLoggedIn(false); setModal(null); setToast(''); setAccountPhoto(asset('account-photo.jpg')); setPatient(PATIENTS[0]); setFavourites([]); setFilters({}); setActiveTab('dashboard'); setStack(['Login']); };
  useEffect(() => { scroller.current?.scrollTo?.(0, 0); }, [screen]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 4000); return () => clearTimeout(t); }, [toast]);
  useEffect(() => {
    const key = (e) => { if (e.altKey && e.key === 'ArrowLeft') { e.preventDefault(); back(); } };
    window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key);
  }, [stack, modal]);
  const title = ({ dashboard: 'Patient Schedules', patients: 'Patients', notifications: 'Notifications', account: 'Account', config: '', "Doctor's Note": 'Doctor Note' })[screen] ?? screen;
  const context = { accountPhoto, setAccountPhoto, role, access, patient, setPatient, go, back, show: setModal, notice: setToast, setLoggedIn, favourites, setFavourites, filters, setFilters };
  return <AppContext.Provider value={context}><main className="website"><header className="website-header"><h1>PEAR Mobile Application</h1><p>Interactive UI Evaluation Prototype</p><label className="role-select">Explore as<select aria-label="Application role" value={role} onChange={(e) => changeRole(e.target.value)}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select></label></header>
    <div className="tablet" aria-label="PEAR portrait tablet simulator"><div className="tablet-camera" /><div className="device-screen">
      <div className="status-bar" aria-hidden="true"><span>10:12</span><span>◂ ▰ ▮</span></div>
      {screen !== 'Login' && screen !== 'config' && <div className="app-header">{stack.length > 1 && <IconButton name="arrow-left" label="Back" onClick={back} />}<h2>{title}</h2>{screen === 'dashboard' && <IconButton name="alert-box" label="Patient daily highlights" onClick={() => setModal({ type: 'highlights' })} />}</div>}
      <div className={`screen-content ${screen === 'Login' ? 'login-content' : ''}`} ref={scroller}><Content key={screen + role} screen={screen} /></div>
      {loggedIn && !['Notification Approval Request', 'Edit Personal Information'].includes(screen) && <nav className="bottom-nav" aria-label="Application navigation">{TABS.map(([key, label, icon]) => <button type="button" key={key} className={activeTab === key ? 'active' : ''} aria-current={activeTab === key ? 'page' : undefined} onClick={() => selectTab(key)}><Icon name={icon} size={22} /><span>{label}</span></button>)}</nav>}
      {modal && <Modal key={modal.type + (modal.context || '')} state={modal} close={() => setModal(null)} />}
      {toast && <div className="toast" role="status">{toast}<button type="button" aria-label="Dismiss message" onClick={() => setToast('')}>×</button></div>}
    </div><div className="tablet-home" /></div>
  </main></AppContext.Provider>;
}
createRoot(document.getElementById('root')).render(<App />);

