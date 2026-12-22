// The small drawings, all flat shapes in the app's own six colours.

// The straw hat marks your place, on the ring and in the episode grid.
export function HatShape() {
  return (
    <>
      <path fill="#E09A1F" d="M2 30C2 24 16 21 36 21C56 21 70 24 70 30C70 36 54 40 36 40C18 40 2 36 2 30Z" />
      <path fill="#FFC83D" d="M1 28C1 22 16 18 36 18C56 18 71 22 71 28C71 33 55 36 36 36C17 36 1 33 1 28Z" />
      <path fill="#C41128" d="M18.500 18H53.500L54.500 26.500C48 30.500 24 30.500 17.500 26.500Z" />
      <path fill="#FFC83D" d="M18.300 20.500C18 9 25 3 36 3C47 3 54 9 53.700 20.500C47 24 25 24 18.300 20.500Z" />
      <path fill="#E09A1F" d="M42 3.800C49 6 53.900 11 53.700 20.500C51 22 47.500 22.800 44 23C46 16 46 9 42 3.800Z" />
    < />
  );
}

export function Hat({ className }) {
  return (
    <svg className={className} viewBox="0 0 72 42" aria-hidden="true">
      <HatShape />
    </svg>
  );
}

// A Den Den Mushi takes after whoever is calling, and this is Shanks calling.
// It delivers every message the app has for you.
export function Snail({ className }) {
  return (
    <svg className={className} viewBox="0 0 66 56" aria-hidden="true">
      <path fill="#960A1D" d="M31 46C22 40 21 22 32 15C44 8 59 16 59 30C59 40 53 46 46 47Z" />
      <path fill="#D0152C" d="M33 44C25 38 25 24 34 18.500C44 13 56 19 56 30C56 39 50 44 44 45Z" />
      <path fill="none" stroke="#fff" strokeWidth="2.600" strokeLinecap="round" d="M40.500 31A3 3 0 0 1 44 28.500A6 6 0 0 1 46.500 37A9.500 9.500 0 0 1 31.500 31" />
      <path fill="#F6C79E" d="M4 52C6 47 6 42 6 37C6 28 12 24 18 24C25 24 28 29 28 35C28 40 30 44 38 45L56 46C61 46 63 50 63 53H6C4 53 3.500 53 4 52Z" />
      <path fill="#DD9A76" d="M27.500 31C28.500 38 30 44 38 45L56 46C61 46 63 50 63 53H40C30 52 26 42 27.500 31Z" />
      <path fill="#F6C79E" d="M8 12L12 12L14 28L9.500 28ZM21 12L25 12L23.500 28L19 28Z" />
      <circle cx="9.500" cy="10" r="6.500" fill="#fff" />
      <circle cx="23.500" cy="10" r="6.500" fill="#fff" />
      <circle cx="10.500" cy="11.500" r="2.400" fill="#000" />
      <circle cx="22.500" cy="11.500" r="2.400" fill="#000" />
      <path fill="#DD9A76" d="M3 10A6.500 6.500 0 0 1 16 10ZM17 10A6.500 6.500 0 0 1 30 10Z" />
      <path stroke="#D0152C" strokeWidth="1.300" strokeLinecap="round" d="M22 3.500L20 16M25 3.500L23 16.500M28 4.500L26 16" />
      <path fill="#D0152C" d="M17 20C11 19 6 24 5 33C9 32 11 29 12 26.500C12 29 11.500 31 10.500 33C14.500 32 16.500 29 17 25C18 29 20 32 24 33.500C23 31 22.500 29 22.500 27C24 30 26 32 29 33C28.500 24 23 19 17 20Z" />
      <path fill="none" stroke="#5B1A16" strokeWidth="2" strokeLinecap="round" d="M9 42C13 45 19 45 23 40" />
    </svg>
  );
}

// The sign in front of a bounty.
export function Berry() {
  return (
    <svg className="berry" viewBox="0 0 30 36" aria-hidden="true">
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M4 3H16C23 3 27 6.500 27 11C27 14 25.500 16.300 22.500 17.300C26.500 18.300 28.500 21 28.500 25C28.500 30 24.500 33 17 33H4ZM11 8.500V14.800H15C18.300 14.800 20 13.700 20 11.600C20 9.500 18.300 8.500 15 8.500ZM11 20V27.500H16C19.700 27.500 21.300 26.200 21.300 23.700C21.300 21.200 19.700 20 16 20Z"
 />
      <path fill="currentColor" d="M0 12.500H14V15H0ZM0 19.500H14V22H0Z" />
    </svg>
  );
}

const ICONS = {
  home: "M1 16.500C1 14.500 4 13.300 6 13V12.500C6 7 8.500 5 12 5S18 7 18 12.500V13C20 13.300 23 14.500 23 16.500C23 18.800 18 20 12 20S1 18.800 1 16.500ZM6.200 14.200L6 15.700C8.500 17 15.500 17 18 15.700L17.800 14.200C15 15.300 9 15.300 6.200 14.200Z",
  episodes: "M12 1.500A10.500 10.500 0 1 1 12 22.500A10.500 10.500 0 1 1 12 1.500ZM12 4A8 8 0 1 0 12 20A8 8 0 1 0 12 4ZM17 7L13.800 13.800L7 17L10.200 10.200ZM12 10.700A1.300 1.300 0 1 0 12 13.300A1.300 1.300 0 1 0 12 10.700Z",
  books: "M3 3H8V21H3ZM9.500 5H14V21H9.500ZM15.300 6.300L19.200 5.200L22.800 19.800L18.900 20.900Z",
  bounty: "M12 1.500C17.500 1.500 21 5.200 21 10C21 13 19.700 15 17.500 16.300V21C17.500 22 17 22.500 16 22.500H8C7 22.500 6.500 22 6.500 21V16.300C4.300 15 3 13 3 10C3 5.200 6.500 1.500 12 1.500ZM8 8.500A2.300 2.500 0 1 0 8 13.500A2.300 2.500 0 1 0 8 8.500ZM12 13.500L10.800 16H13.200ZM14.200 6.500L13 14.500H14.300L15.500 6.500ZM16.400 6.500L15.200 14.500H16.500L17.700 6.500ZM18.500 6.700L17.500 13.800H18.700L19.600 7.800Z",
};

export function Icon({ name }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" fillRule="evenodd" d={ICONS[name]} />
    </svg>
  );
}
