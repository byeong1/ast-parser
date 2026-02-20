import fs from 'fs';
import path from 'path';
import chokidar from 'chokidar';
import type { AppConfig } from '../type/application.type';
import Parser from '../service/parser';
import Classifier from '../service/classifier';
import Grouper from '../service/grouper';
import Sorter from '../service/sorter';
import Rebuilder from '../service/rebuilder';
import Generator from '../service/generator';
import ImportSorter from '../service/import-sorter';
import CommentConverter from '../service/comment-converter';

export default class Application {
  private readonly config: AppConfig;
  private readonly importSorter: ImportSorter;
  private readonly recentlyWritten: Set<string>;

  constructor(config?: AppConfig | string) {
    const loadedConfig = this._resolveConfig(config);

    this.config = {
      classificationRules: loadedConfig.classificationRules || [],
      groupOrder: loadedConfig.groupOrder || [],
      watchDirs: loadedConfig.watchDirs || ['temp'],
      ignoreDirs: loadedConfig.ignoreDirs || ['node_modules', '.git', 'dist', 'build', '.next'],
      plugins: loadedConfig.plugins || ['typescript'],
      sourceType: loadedConfig.sourceType || 'module',
      commentType: loadedConfig.commentType || 'CommentBlock',
      extensions: loadedConfig.extensions || ['.js', '.ts', '.jsx', '.tsx'],
    };

    this.importSorter = this._buildImportSorter();
    this.recentlyWritten = new Set();
  }

  public static loadConfig(configPath: string): Partial<AppConfig> {
    const resolvedPath = path.resolve(configPath);

    if (!fs.existsSync(resolvedPath)) {
      throw new Error(`[Application] Config file not found: ${resolvedPath}`);
    }

    const raw = fs.readFileSync(resolvedPath, 'utf-8');
    return JSON.parse(raw);
  }

  // ── Run 모드: 1회 실행 ──

  public run(targetPath: string): void {
    const resolvedPath = path.resolve(targetPath);

    if (!fs.existsSync(resolvedPath)) {
      console.error(`[Error] Not found: ${resolvedPath}`);
      process.exit(1);
    }

    const stat = fs.statSync(resolvedPath);

    if (stat.isFile()) {
      if (!this._isSupportedFile(resolvedPath)) {
        console.error(`[Error] Unsupported extension: ${path.extname(resolvedPath)}`);
        process.exit(1);
      }

      console.log(`[Target] ${resolvedPath}\n`);
      const { sorted, error } = this._sortFile(resolvedPath);

      if (error) {
        console.error(`[Error] ${error}`);
      } else if (sorted) {
        console.log(`[Done] ${path.basename(resolvedPath)}`);
      } else {
        console.log(`[Skip] ${path.basename(resolvedPath)}`);
      }
      return;
    }

    const targetFiles = this._getTargetFiles(resolvedPath);

    if (targetFiles.length === 0) {
      console.log(`[Info] No supported files found in: ${resolvedPath}`);
      return;
    }

    console.log(`[Target] ${resolvedPath}`);
    console.log(`[Found] ${targetFiles.length} file(s)\n`);

    let successCount = 0;
    let skipCount = 0;

    targetFiles.forEach((filePath) => {
      const relativePath = path.relative(resolvedPath, filePath);
      const { sorted, error } = this._sortFile(filePath);

      if (error) {
        console.error(`[Error] ${relativePath}: ${error}`);
      } else if (sorted) {
        console.log(`[Done] ${relativePath}`);
        successCount++;
      } else {
        console.log(`[Skip] ${relativePath}`);
        skipCount++;
      }
    });

    console.log(`\n[Result] ${successCount} updated, ${skipCount} skipped, ${targetFiles.length} total`);
  }

  // ── Watch 모드: 폴더 감시 ──

  public watch(baseDir: string): void {
    const resolvedBase = path.resolve(baseDir);
    const watchPaths = this.config.watchDirs.map(
      (dir) => path.resolve(resolvedBase, dir)
    );

    const validPaths = watchPaths.filter((dirPath) => {
      if (!fs.existsSync(dirPath)) {
        console.log(`[Warn] Directory not found, skipping: ${dirPath}`);
        return false;
      }
      return true;
    });

    if (validPaths.length === 0) {
      console.error('[Error] No valid watch directories found');
      process.exit(1);
    }

    const ignoredPattern = (filePath: string): boolean => {
      return this.config.ignoreDirs.some(
        (dir) => filePath.includes(path.sep + dir + path.sep) || filePath.endsWith(path.sep + dir)
      );
    };

    const watcher = chokidar.watch(validPaths, {
      persistent: true,
      ignoreInitial: true,
      ignored: ignoredPattern,
      awaitWriteFinish: {
        stabilityThreshold: 300,
        pollInterval: 100,
      },
    });

    const handleChange = (filePath: string): void => {
      if (this.recentlyWritten.has(filePath)) {
        this.recentlyWritten.delete(filePath);
        return;
      }

      if (!this._isSupportedFile(filePath)) {
        return;
      }

      const relativePath = path.relative(resolvedBase, filePath);
      const timestamp = new Date().toLocaleTimeString('ko-KR', { hour12: false });

      this.recentlyWritten.add(filePath);
      const { sorted, error } = this._sortFile(filePath);

      if (error) {
        console.error(`[${timestamp}] Error: ${relativePath}: ${error}`);
        this.recentlyWritten.delete(filePath);
      } else if (sorted) {
        console.log(`[${timestamp}] Sorted: ${relativePath}`);
      } else {
        this.recentlyWritten.delete(filePath);
      }
    };

    watcher
      .on('change', handleChange)
      .on('add', handleChange)
      .on('ready', () => {
        console.log('=================================');
        console.log(' Import Sorter - File Watcher');
        console.log('=================================');
        console.log(`[Watch] ${validPaths.length} director(ies)`);
        validPaths.forEach((p) => console.log(`  - ${p}`));
        console.log(`[Ignore] ${this.config.ignoreDirs.join(', ')}`);
        console.log(`[Extensions] ${this.config.extensions.join(', ')}`);
        console.log('[Status] Waiting for file changes...');
        console.log('[Stop] Ctrl+C to stop\n');
      })
      .on('error', (err: unknown) => {
        console.error(`[Watcher Error] ${(err as Error).message}`);
      });

    process.on('SIGINT', () => {
      console.log('\n[Stop] Watcher stopped.');
      watcher.close();
      process.exit(0);
    });
  }

  // ── Private ──

  private _resolveConfig(config?: AppConfig | string): Partial<AppConfig> {
    if (config && typeof config === 'object') {
      return config;
    }

    if (typeof config === 'string') {
      return Application.loadConfig(config);
    }

    const defaultPath = path.resolve(process.cwd(), 'Sorter.config.json');
    if (fs.existsSync(defaultPath)) {
      return Application.loadConfig(defaultPath);
    }

    throw new Error('[Application] Sorter.config.json not found. Please create config file.');
  }

  private _buildImportSorter(): ImportSorter {
    const parser = new Parser({
      sourceType: this.config.sourceType,
      plugins: this.config.plugins,
    });
    const classifier = new Classifier(this.config.classificationRules);
    const grouper = new Grouper(classifier);
    const sorter = new Sorter(this.config.groupOrder);
    const rebuilder = new Rebuilder({ commentType: this.config.commentType });
    const generator = new Generator();
    const commentConverter = new CommentConverter();

    return new ImportSorter({
      parser,
      grouper,
      sorter,
      rebuilder,
      generator,
      commentConverter,
    });
  }

  private _sortFile(filePath: string): { sorted: boolean; error: string | null } {
    try {
      const originalCode = fs.readFileSync(filePath, 'utf-8');

      if (!originalCode.includes('import ')) {
        return { sorted: false, error: null };
      }

      const result = this.importSorter.sort(originalCode, { verbose: false });

      if (result === originalCode) {
        return { sorted: false, error: null };
      }

      fs.writeFileSync(filePath, result, 'utf-8');
      return { sorted: true, error: null };
    } catch (err) {
      return { sorted: false, error: (err as Error).message };
    }
  }

  private _isSupportedFile(filePath: string): boolean {
    return this.config.extensions.includes(path.extname(filePath));
  }

  private _getTargetFiles(dir: string): string[] {
    const results: string[] = [];
    const entries = fs.readdirSync(dir, { withFileTypes: true });

    entries.forEach((entry) => {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        results.push(...this._getTargetFiles(fullPath));
      } else if (this._isSupportedFile(fullPath)) {
        results.push(fullPath);
      }
    });

    return results;
  }
}
