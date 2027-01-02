// What each gesture on the card with bookmark rows leaves on main at 457912b, the build before the rail's frames
// (test/rail-frame-rows-chromium.test.mjs, RECORD=1), at the card's present size: where the card stands (`at`) and
// how far its list can scroll (`from`) are of a build with rows of two lines. A row goes by its number.
export const MAIN = {
  '1 hover, no jump':
    'rows 1234567 from 0, over -, x of -, focus -, at 249+328, hits - -; stored 1234567',
  '1 hover, in a jump':
    'rows 1234567 from 0, over -, x of -, focus tick, at 249+328, hits - -; stored 1234567',
  '1 hover, across its end':
    'rows 1234567 from 0, over -, x of -, focus tick, at 249+328, hits - -; stored 1234567',
  '1 across the gap, no jump':
    'rows 1234567 from 0, over 3, x of 3, focus -, at 249+328, hits go 3; stored 1234567',
  '1 across the gap, in a jump':
    'rows 1234567 from 0, over 3, x of 3, focus tick, at 249+328, hits go 3; stored 1234567',
  '1 across the gap, across its end':
    'rows 1234567 from 0, over 3, x of 3, focus tick, at 249+328, hits go 3; stored 1234567',
  '1 scroll, no jump':
    'rows 1234567 from 30, over 3, x of 3, focus -, at 249+328, hits go 3; stored 1234567',
  '1 scroll, in a jump':
    'rows 1234567 from 30, over 3, x of 3, focus tick, at 249+328, hits go 3; stored 1234567',
  '1 scroll, across its end':
    'rows 1234567 from 30, over 3, x of 3, focus tick, at 249+328, hits go 3; stored 1234567',
  '1 ×, no jump':
    'rows 134567 from 0, over 3, x of 3, focus -, at 249+328, hits x 3; stored 134567',
  '1 ×, in a jump':
    'rows 134567 from 0, over 3, x of 3, focus tick, at 249+328, hits x 3; stored 134567',
  '1 ×, across its end':
    'rows 134567 from 0, over 3, x of 3, focus tick, at 249+328, hits x 3; stored 134567',
  '1 scroll, then ×, no jump':
    'rows 124567 from 0, over 2, x of 2, focus -, at 249+328, hits x 2; stored 124567',
  '1 scroll, then ×, in a jump':
    'rows 124567 from 0, over 2, x of 2, focus tick, at 249+328, hits x 2; stored 124567',
  '1 scroll, then ×, across its end':
    'rows 124567 from 0, over 2, x of 2, focus tick, at 249+328, hits x 2; stored 124567',
  '1 Delete at the end of the list, no jump':
    'rows 123456 from 61, over -, x of 6, focus row 6, at 249+328, hits - -; stored 123456',
  '1 Delete at the end of the list, in a jump':
    'rows 123456 from 61, over -, x of 6, focus row 6, at 249+328, hits - -; stored 123456',
  '1 Delete at the end of the list, across its end':
    'rows 123456 from 61, over -, x of 6, focus row 6, at 249+328, hits - -; stored 123456',
  '1 opened by key under a resting pointer, no jump':
    'rows 1234567 from 0, over 2, x of 12, focus row 1, at 249+328, hits x 2; stored 1234567',
  '1 opened by key under a resting pointer, in a jump':
    'rows 1234567 from 0, over 2, x of 12, focus row 1, at 249+328, hits x 2; stored 1234567',
  '1 opened by key under a resting pointer, across its end':
    'rows 1234567 from 0, over 2, x of 12, focus row 1, at 249+328, hits x 2; stored 1234567',
  '1 the window lower, no jump':
    'rows 1234567 from 0, over 2, x of 2, focus -, at 249+328, hits go 2; stored 1234567',
  '1 the window lower, in a jump':
    'rows 1234567 from 0, over 2, x of 2, focus tick, at 249+328, hits go 2; stored 1234567',
  '1 the window lower, across its end':
    'rows 1234567 from 0, over 2, x of 2, focus tick, at 249+328, hits go 2; stored 1234567',
  '1 removed and brought back, no jump':
    'rows 1234567 from 0, over -, x of -, focus -, at 249+328, hits - -; stored 1234567',
  '1 removed and brought back, in a jump':
    'rows 1234567 from 0, over -, x of -, focus -, at 249+328, hits - -; stored 1234567',
  '1 removed and brought back, across its end':
    'rows 1234567 from 0, over -, x of -, focus -, at 249+328, hits - -; stored 1234567',
  '1.25 hover, no jump':
    'rows 1234567 from 0, over -, x of -, focus -, at 160+327, hits - -; stored 1234567',
  '1.25 hover, in a jump':
    'rows 1234567 from 0, over -, x of -, focus tick, at 160+327, hits - -; stored 1234567',
  '1.25 hover, across its end':
    'rows 1234567 from 0, over -, x of -, focus tick, at 160+327, hits - -; stored 1234567',
  '1.25 across the gap, no jump':
    'rows 1234567 from 0, over 3, x of 3, focus -, at 160+327, hits go 3; stored 1234567',
  '1.25 across the gap, in a jump':
    'rows 1234567 from 0, over 3, x of 3, focus tick, at 160+327, hits go 3; stored 1234567',
  '1.25 across the gap, across its end':
    'rows 1234567 from 0, over 3, x of 3, focus tick, at 160+327, hits go 3; stored 1234567',
  '1.25 scroll, no jump':
    'rows 1234567 from 30, over 3, x of 3, focus -, at 160+327, hits go 3; stored 1234567',
  '1.25 scroll, in a jump':
    'rows 1234567 from 30, over 3, x of 3, focus tick, at 160+327, hits go 3; stored 1234567',
  '1.25 scroll, across its end':
    'rows 1234567 from 30, over 3, x of 3, focus tick, at 160+327, hits go 3; stored 1234567',
  '1.25 ×, no jump':
    'rows 134567 from 0, over 3, x of 3, focus -, at 160+327, hits x 3; stored 134567',
  '1.25 ×, in a jump':
    'rows 134567 from 0, over 3, x of 3, focus tick, at 160+327, hits x 3; stored 134567',
  '1.25 ×, across its end':
    'rows 134567 from 0, over 3, x of 3, focus tick, at 160+327, hits x 3; stored 134567',
  '1.25 scroll, then ×, no jump':
    'rows 124567 from 0, over 2, x of 2, focus -, at 160+327, hits x 2; stored 124567',
  '1.25 scroll, then ×, in a jump':
    'rows 124567 from 0, over 2, x of 2, focus tick, at 160+327, hits x 2; stored 124567',
  '1.25 scroll, then ×, across its end':
    'rows 124567 from 0, over 2, x of 2, focus tick, at 160+327, hits x 2; stored 124567',
  '1.25 Delete at the end of the list, no jump':
    'rows 123456 from 62, over -, x of 6, focus row 6, at 160+327, hits - -; stored 123456',
  '1.25 Delete at the end of the list, in a jump':
    'rows 123456 from 62, over -, x of 6, focus row 6, at 160+327, hits - -; stored 123456',
  '1.25 Delete at the end of the list, across its end':
    'rows 123456 from 62, over -, x of 6, focus row 6, at 160+327, hits - -; stored 123456',
  '1.25 opened by key under a resting pointer, no jump':
    'rows 1234567 from 0, over 2, x of 12, focus row 1, at 160+327, hits x 2; stored 1234567',
  '1.25 opened by key under a resting pointer, in a jump':
    'rows 1234567 from 0, over 2, x of 12, focus row 1, at 160+327, hits x 2; stored 1234567',
  '1.25 opened by key under a resting pointer, across its end':
    'rows 1234567 from 0, over 2, x of 12, focus row 1, at 160+327, hits x 2; stored 1234567',
  '1.25 the window lower, no jump':
    'rows 1234567 from 0, over 2, x of 2, focus -, at 160+327, hits go 2; stored 1234567',
  '1.25 the window lower, in a jump':
    'rows 1234567 from 0, over 2, x of 2, focus tick, at 160+327, hits go 2; stored 1234567',
  '1.25 the window lower, across its end':
    'rows 1234567 from 0, over 2, x of 2, focus tick, at 160+327, hits go 2; stored 1234567',
  '1.25 removed and brought back, no jump':
    'rows 1234567 from 0, over -, x of -, focus -, at 160+327, hits - -; stored 1234567',
  '1.25 removed and brought back, in a jump':
    'rows 1234567 from 0, over -, x of -, focus -, at 160+327, hits - -; stored 1234567',
  '1.25 removed and brought back, across its end':
    'rows 1234567 from 0, over -, x of -, focus -, at 160+327, hits - -; stored 1234567',
};
