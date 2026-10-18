/** Huge outlined section title that fills with orange on scroll. */
export default function Heading({
  children,
  id,
}: {
  children: string;
  id?: string;
}) {
  return (
    <h2 className="big" data-text={children} id={id}>
      <span>{children}</span>
    </h2>
  );
}
