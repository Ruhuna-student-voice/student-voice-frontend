// Names of the 4 steps
const steps = ['Verify', 'OTP', 'Write Case', 'Review'];

// "current" is the step number (1 to 4) sent from the page
export default function StepProgress({ current }) {
  // Each step is 25% of the progress bar
  const percent = current * 25;
  return (
    <div>
      {/* Top row: step title on left, percent on right */}
      <div style={{ display:'flex', justifyContent:'space-between' }}>
        {/* Example: "Step 2 of 4: OTP" */}
        <strong style={{ color:'#7c22ce' }}>Step {current} of 4: {steps[current-1]}</strong>
        {/* Example: "50% complete" */}
        <span>{percent}% complete</span>
      </div>
      {/* Grey bar behind the purple bar */}
      <div style={{ height:8, background:'#eee', borderRadius:8, margin:'12px 0' }}>
        {/* Purple bar: width changes with percent */}
        <div style={{ width:`${percent}%`, height:'100%', background:'#7c22ce', borderRadius:8 }} />
      </div>
      {/* Row of step names */}
      <div style={{ display:'flex', justifyContent:'space-between', fontSize:13 }}>
        {/* Loop through every step name */}
        {steps.map((s, i) => (
          // Green if the step is finished, dark if not
          <span key={s} style={{ color: i + 1 < current ? '#188040' : '#0f172a' }}>
            {/* Show number and name, example: "1. Verify" */}
            {i + 1}. {s}
          </span>
        ))}
      </div>
    </div>
  );
}