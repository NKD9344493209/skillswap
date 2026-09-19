import '@testing-library/jest-dom';

// react-router v7 needs these Web APIs, which CRA's jsdom test env doesn't provide
import { TextEncoder, TextDecoder } from 'util';
if (!global.TextEncoder) global.TextEncoder = TextEncoder;
if (!global.TextDecoder) global.TextDecoder = TextDecoder;
