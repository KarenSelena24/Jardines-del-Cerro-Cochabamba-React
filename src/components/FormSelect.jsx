export default function FormSelect({ id, name, label, value, options, placeholder, onChange }) {
  return (
    <div className="campo">
      <label htmlFor={id} className="campo__label">{label}</label>
      <select id={id} name={name} className="campo__input campo__select" value={value} required onChange={onChange}>
        <option value="" disabled>{placeholder}</option>
        {options.map((option) => {
          const optionValue = typeof option === 'string' ? option : option.value
          const optionLabel = typeof option === 'string' ? option : option.label
          return <option key={optionValue} value={optionValue}>{optionLabel}</option>
        })}
      </select>
    </div>
  )
}