// One emblem per arc, each on a black disc: a barrel for East Blue, the sea
// train for Water Seven, a torii gate for Wano, and so on.
const petals = (count, turn) => Array.from({ length: count }, (_, i) => `rotate(${turn + (i * 360) / count} 24 24)`);

const EMBLEMS = {
  "east-blue": (
    <>
      <path fill="#E09A1F" d="M15 11H33C37 18 37 28 33 36H15C11 28 11 18 15 11Z" />
      <path fill="#FFC83D" d="M20 11H28C30 18 30 28 28 36H20C18 28 18 18 20 11Z" />
      <path fill="#D0152C" d="M13.200 16H34.800L35.700 20H12.300ZM12.300 27H35.700L34.800 31H13.200Z" />
      <path fill="#fff" d="M0 36C4 32 8 32 12 35C16 38 20 38 24 35C28 32 32 32 36 35C40 38 44 37 48 34V48H0Z" />
    < />
  ),
  alabasta: (
    <>
      <path fill="#fff" d="M8 27H13V40H8ZM35 27H40V40H35ZM15 26H33V42H15Z" />
      <path fill="#FFC83D" d="M24 6C25 10 34 14 34 21C34 24 32 26 31 27H17C16 26 14 24 14 21C14 14 23 10 24 6Z" />
      <path fill="#E09A1F" d="M24 6C25 10 34 14 34 21C34 24 32 26 31 27H26C29 20 27 12 24 6Z" />
      <path fill="#D0152C" d="M10.500 18C11 20 14 21.500 14 24.500C14 26 13.500 27 13 27.500H8C7.500 27 7 26 7 24.500C7 21.500 10 20 10.500 18ZM37.500 18C38 20 41 21.500 41 24.500C41 26 40.500 27 40 27.500H35C34.500 27 34 26 34 24.500C34 21.500 37 20 37.500 18Z" />
      <path fill="#000" d="M20 42V35C20 31 24 29 24 29C24 29 28 31 28 35V42Z" />
      <path fill="#E09A1F" d="M0 40C10 36 38 36 48 40V48H0Z" />
    < />
  ),
  skypiea: (
    <>
      <path fill="#E09A1F" d="M21 9A3 3 0 0 1 27 9V13H21Z" />
      <path fill="#FFC83D" d="M24 11C32 11 33 18 33.500 24C33.800 28 36 30 37 33H11C12 30 14.200 28 14.500 24C15 18 16 11 24 11Z" />
      <path fill="#E09A1F" d="M27 11.500C32 13 33 18 33.500 24C33.800 28 36 30 37 33H29C31 27 31 17 27 11.500Z" />
      <path fill="#fff" d="M4 40C3 35 8 32 12 34C14 29 21 29 23 33C27 29 34 30 35 35C40 32 46 36 45 41C44 46 34 48 24 48C14 48 5 45 4 40Z" />
    < />
  ),
  water7: (
    <>
      <path fill="#D8D2DC" d="M20 5H30L28.500 15H21.500Z" />
      <path fill="#FFC83D" d="M10 17H38V21H10Z" />
      <circle cx="24" cy="26" r="12" fill="#D0152C" />
      <circle cx="24" cy="26" r="8.500" fill="#960A1D" />
      <circle cx="24" cy="26" r="3.500" fill="#FFC83D" />
      <path fill="#FFC83D" d="M12 35H36L40 42H8Z" />
      <path fill="#fff" d="M0 41C4 38 8 38 12 40C16 43 20 43 24 40C28 38 32 38 36 40C40 43 44 42 48 39V48H0Z" />
    < />
  ),
  "thriller-bark": (
    <>
      <path fill="#fff" d="M24 8C33 8 37 15 37 23C37 28 41 31 42 35C39 37 35 36 33 34C32 39 28 42 25 37C22 42 17 41 16 35C13 38 9 38 6 35C10 32 11 28 11 23C11 15 15 8 24 8Z" />
      <path fill="#000" d="M17 18A3 4 0 1 1 17 26A3 4 0 1 1 17 18ZM29 18A3 4 0 1 1 29 26A3 4 0 1 1 29 18Z" />
      <path fill="#D0152C" d="M20 28H28C28 34 20 34 20 28Z" />
    < />
  ),
  "summit-war": (
    <>
      <path fill="#D0152C" d="M26 4C28 13 39 17 39 30C39 38 32 44 24 44C16 44 9 38 9 30C9 23 13 20 14 14C18 16 19 19 19 22C24 18 27 12 26 4Z" />
      <path fill="#FFC83D" d="M25 18C26 24 33 27 33 34C33 40 29 43 24 43C19 43 15 40 15 35C15 31 18 29 19 26C21 27 22 28 22 30C25 27 26 23 25 18Z" />
      <path fill="#fff" d="M25 31C26 34 28.500 35 28.500 38.500C28.500 41 26.500 43 24 43C21.500 43 19.500 41 19.500 38.500C19.500 35.500 24 35 25 31Z" />
    < />
  ),
  "fishman-island": (
    <>
      <path fill="#D0152C" d="M6 24C12 12 27 12 33 22L42 14C40 20 40 28 42 34L33 27C27 36 12 36 6 24Z" />
      <path fill="#960A1D" d="M14 15.500C19 8 26 9 28 17.200C23 13.800 18.500 13.700 14 15.500Z" />
      <path fill="#FFC83D" d="M21 14.500C25 20 25 28 21 33.500C24 33 26.500 31.800 28.500 30C31 26 31 21 28.500 18C26.500 16.200 24 15 21 14.500Z" />
      <circle cx="14" cy="22" r="2.600" fill="#fff" />
      <circle cx="13.500" cy="22" r="1.300" fill="#000" />
      <g fill="none" stroke="#fff" strokeWidth="1.800">
      <circle cx="9" cy="13" r="3" />
      <circle cx="17" cy="6.500" r="2" />
      </g>
    < />
  ),
  dressrosa: (
    <>
      {petals(12, 0).map((turn) => <path key={turn} fill="#FFC83D" transform={turn} d="M24 24C20 16 21 9 24 5C27 9 28 16 24 24Z" />)}
      {petals(12, 15).map((turn) => <path key={turn} fill="#E09A1F" transform={turn} d="M24 24C22 18 22.500 13 24 10C25.500 13 26 18 24 24Z" />)}
      <circle cx="24" cy="24" r="8" fill="#960A1D" />
      <circle cx="24" cy="24" r="4.500" fill="#D0152C" />
    < />
  ),
  "whole-cake": (
    <>
      <path fill="#fff" d="M23 7H25V14H23ZM16 9H18V15H16ZM30 9H32V15H30Z" />
      <path fill="#FFC83D" d="M24 2C25.500 4 25.500 7 24 7C22.500 7 22.500 4 24 2ZM17 4C18.500 6 18.500 9 17 9C15.500 9 15.500 6 17 4ZM31 4C32.500 6 32.500 9 31 9C29.500 9 29.500 6 31 4Z" />
      <path fill="#D0152C" d="M13 14H35V24H13ZM7 26H41V39H7Z" />
      <path fill="#fff" d="M13 14H35V18C35 20.500 31.500 20.500 31.300 18C31.200 21 27.700 21 27.700 18C27.700 21 24 21 24 18C24 21 20.300 21 20.300 18C20.300 21 16.700 21 16.700 18C16.500 20.500 13 20.500 13 18ZM7 25H41V30C41 33 36.500 33 36.200 30C36 34 31.300 34 31.300 30C31.300 34 26.500 34 26.500 30C26.500 34 21.700 34 21.700 30C21.700 34 16.800 34 16.800 30C16.800 34 12 34 11.800 30C11.500 33 7 33 7 30Z" />
      <path fill="#D8D2DC" d="M4 39H44V42H4Z" />
    < />
  ),
  wano: (
    <>
      <circle cx="24" cy="22" r="13" fill="#fff" />
      <path fill="#D0152C" d="M7 11C17 15 31 15 41 11L40 17.500C30 19.500 18 19.500 8 17.500ZM12 24H36V28H12Z" />
      <path fill="#D0152C" d="M14 17H18.500L17.500 42H12.500ZM34 17H29.500L30.500 42H35.500ZM22.500 18H25.500V25H22.500Z" />
      <path fill="#960A1D" d="M5 40H43V48H5Z" />
    < />
  ),
  egghead: (
    <>
      <path fill="#fff" d="M24 6C32 6 38 18 38 27C38 36 32 42 24 42C16 42 10 36 10 27C10 18 16 6 24 6Z" />
      <path fill="#D8D2DC" d="M27 6.700C34 9 38 19 38 27C38 36 32 42 24 42C22 42 20 41.600 18.300 41C28 39 33 32 32.500 22C32.300 16 30 10 27 6.700Z" />
      <path fill="#000" d="M10 25L15 21L19 26L24 20L29 26L33 21L38 25V29L33 25L29 30L24 24L19 30L15 25L10 29Z" />
      <circle cx="18.500" cy="34" r="2.300" fill="#D0152C" />
      <circle cx="29" cy="34" r="2.300" fill="#D0152C" />
    < />
  ),
  elbaf: (
    <>
      <path fill="#fff" d="M14 27C6 27 2 19 5 9C8 16 13 17 17 18ZM34 27C42 27 46 19 43 9C40 16 35 17 31 18Z" />
      <path fill="#FFC83D" d="M24 12C32 12 36 18 36 25V31H12V25C12 18 16 12 24 12Z" />
      <path fill="#E09A1F" d="M27 12.200C33 13.500 36 18.500 36 25V31H30C31 24 30.500 17 27 12.200Z" />
      <path fill="#D0152C" d="M10 29H38V35H10Z" />
      <path fill="#D0152C" d="M22 12H26V29H22Z" />
      <path fill="#FFC83D" d="M21.500 32L26.500 32L24 42Z" />
    < />
  ),
};

export default function ArcEmblem({ id, className = "" }) {
  return (
    <svg className={`emblem ${className}`} viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" />
      {EMBLEMS[id]}
    </svg>
  );
}
