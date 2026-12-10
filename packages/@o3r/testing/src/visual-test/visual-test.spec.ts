import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import {
  PNG,
} from 'pngjs';
import {
  compareScreenshot,
} from './visual-test';

describe('compareScreenshot', () => {
  let directory: string;
  let baseImagePath: string;
  let reportDirectory: string;

  const createImage = (width: number, height: number, color: number) => {
    const image = new PNG({ width, height });
    image.data.fill(color);
    for (let index = 3; index < image.data.length; index += 4) {
      image.data[index] = 255;
    }
    return PNG.sync.write(image);
  };

  beforeEach(() => {
    directory = fs.mkdtempSync(path.join(os.tmpdir(), 'otter-visual-test-'));
    baseImagePath = path.join(directory, 'base.png');
    reportDirectory = path.join(directory, 'report');
    fs.writeFileSync(baseImagePath, createImage(2, 2, 255));
  });

  afterEach(() => {
    fs.rmSync(directory, { recursive: true, force: true });
  });

  it('accepts identical screenshots without writing diff images', () => {
    const screenshot = fs.readFileSync(baseImagePath).toString('base64');

    expect(compareScreenshot(screenshot, baseImagePath, 0, reportDirectory)).toEqual({
      diff: { actualDiff: 0, threshold: 0, screenshotName: 'base' }
    });
    expect(fs.existsSync(reportDirectory)).toBe(false);
  });

  it('reports the percentage of changed pixels and writes diff images', () => {
    const screenshot = createImage(2, 2, 0).toString('base64');

    expect(compareScreenshot(screenshot, baseImagePath, 0, reportDirectory)).toEqual({
      diff: { actualDiff: 100, threshold: 0, screenshotName: 'base' }
    });
    const diffDirectory = path.join(reportDirectory, 'screenshots-diff', 'base');
    expect(fs.readdirSync(diffDirectory).toSorted()).toEqual(['diff.png', 'new.png', 'old.png']);
    expect(PNG.sync.read(fs.readFileSync(path.join(diffDirectory, 'new.png'))).data)
      .toEqual(PNG.sync.read(Buffer.from(screenshot, 'base64')).data);
  });

  it('reports mismatched image sizes instead of throwing', () => {
    const screenshot = createImage(3, 2, 255).toString('base64');

    expect(compareScreenshot(screenshot, baseImagePath, 0, reportDirectory)).toEqual({
      imagesSize: { screenshotName: 'base' }
    });
    const diffDirectory = path.join(reportDirectory, 'screenshots-diff', 'base');
    expect(fs.readdirSync(diffDirectory).toSorted()).toEqual(['diff.png', 'new.png', 'old.png']);
  });
});
