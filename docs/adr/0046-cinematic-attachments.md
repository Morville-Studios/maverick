# ADR-0046 · Bind multiple positioned props to named joints

MAV-146 C5 requires several independent attachments on one evaluated pose.
The existing camera bank accepts one attachment and matches a root group
by scale and child count. Two identical held objects make this ambiguous.
Keep that form compatible. Add an optional immutable `attachments` list
to the same render, capture and reference options. Use authored root node
IDs from the frame. Resolve positions after pose evaluation and before any
panels draw. Apply world offsets in metres, preserving the directed node
rotation and scale. Reject ambiguous, missing or nested targets. The
bank does not infer a grip, origin or cut policy. Cinemo retains direction,
and existing particle emitter clocks remain independent.
