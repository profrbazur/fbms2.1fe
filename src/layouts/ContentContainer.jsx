/**
 * Width-constrained, consistently-padded wrapper around routed page
 * content. Mirrors rawhtml/'s `max-w-container-max mx-auto` pattern.
 */
function ContentContainer({ children }) {
  return (
    <div className="mx-auto w-full max-w-[1440px] p-4 md:p-8">{children}</div>
  );
}

export default ContentContainer;
