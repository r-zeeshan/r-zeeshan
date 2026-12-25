/** The room of the house a post is about, lit. Decorative: the post's own text says what it shows. */
export default function NoteRoom({ room, eager = false }: { room: string; eager?: boolean }) {
  return (
    <span className="room-pic block" aria-hidden="true">
      <img
        src={`/house/${room}-after.webp`}
        alt=""
        width={1320}
        height={870}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
    </span>
  );
}
