import { JollyShape } from "./JollyRoger";

// The little Jolly Roger that marks your place, on the ring and in the grid.
export function PlaceShape() {
  return <JollyShape bones={false} ink={17} />;
}

export function Place({ className }) {
  return (
    <svg className={className} viewBox="20 0 360 350" aria-hidden="true">
      <PlaceShape />
    </svg>
  );
}

// The Den Den Mushi that delivers every message the app has for you. They take
// after whoever is calling, and this one has a straw hat on.
export function Snail({ className }) {
  return (
    <svg className={className} viewBox="0 0 84 72" aria-hidden="true">
      <g stroke="#000" strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round">
        <path fill="#e0262d" d="M40 58C28 50 28 28 43 19C58 11 77 21 77 40C77 52 69 60 58 60Z" />
        <path fill="none" stroke="#fff" d="M52 42C50 36 57 32 62 36C68 41 64 51 55 51C45 51 40 40 45 32" />
        <path fill="#fff" d="M13 36L12 20H18L19 36ZM31 36L32 20H26L25 36Z" />
        <path fill="#fff" d="M4 66C7 60 6 52 7 45C9 35 15 31 22 31C31 31 35 37 35 45C35 53 39 57 48 58L70 59C77 60 81 64 81 68H7C4 68 3 67 4 66Z" />
        <path fill="none" d="M12 52C16 57 24 57 28 51" />
        <circle cx="13" cy="20" r="8.500" fill="#fff" />
        <circle cx="31" cy="20" r="8.500" fill="#fff" />
        <path strokeWidth="5" d="M15 21H15.010M29 21H29.010" />
        <path fill="#ffcb2e" d="M9 11C9 4 15 2 22 2C29 2 35 4 35 11Z" />
        <path fill="#ffcb2e" d="M2 12H42" strokeWidth="8" />
        <path stroke="#ffcb2e" d="M3 12H41" />
      </g>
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
  home: "M2 9.800C2 8.900 3 8.500 4.200 8.400C4.300 4 7.500 1.500 12 1.500S19.700 4 19.800 8.400C21 8.500 22 8.900 22 9.800C22 10.700 21 11 19.700 11.100C19.700 14.200 18.300 16.400 16.200 17.500V21C16.200 22 15.600 22.500 14.700 22.500H9.300C8.400 22.500 7.800 22 7.800 21V17.500C5.700 16.400 4.300 14.200 4.300 11.100C3 11 2 10.700 2 9.800ZM6.200 6.800C9 7.600 15 7.600 17.800 6.800L18 8.300C15 9.100 9 9.100 6 8.300ZM8.800 11.300A2 2.200 0 1 0 8.800 15.700A2 2.200 0 1 0 8.800 11.300ZM15.200 11.300A2 2.200 0 1 0 15.200 15.700A2 2.200 0 1 0 15.200 11.300ZM10 18.500V21H11V18.500ZM13 18.500V21H14V18.500Z",
  episodes: "M12 1.500A10.500 10.500 0 1 1 12 22.500A10.500 10.500 0 1 1 12 1.500ZM12 4A8 8 0 1 0 12 20A8 8 0 1 0 12 4ZM17 7L13.800 13.800L7 17L10.200 10.200ZM12 10.700A1.300 1.300 0 1 0 12 13.300A1.300 1.300 0 1 0 12 10.700Z",
  books: "M3 3H8V21H3ZM9.500 5H14V21H9.500ZM15.300 6.300L19.200 5.200L22.800 19.800L18.900 20.900Z",
  flag: "M2.500 1.500H5V22.500H2.500ZM6.200 3.500C9 2 11.500 2.300 14 3.500C16.500 4.700 19 4.600 22 3.300V15.500C19 16.900 16.500 17 14 15.800C11.500 14.600 9 14.300 6.200 15.800ZM14 6C11.700 6 10.300 7.300 10.300 9.200C10.300 10.400 10.900 11.300 11.900 11.800V13.500H16.100V11.800C17.100 11.300 17.700 10.400 17.700 9.200C17.700 7.300 16.300 6 14 6ZM12.700 8.300A1 1.100 0 1 0 12.700 10.500A1 1.100 0 1 0 12.700 8.300ZM15.300 8.300A1 1.100 0 1 0 15.300 10.500A1 1.100 0 1 0 15.300 8.300Z",
};

export function Icon({ name }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" fillRule="evenodd" d={ICONS[name]} />
    </svg>
  );
}
