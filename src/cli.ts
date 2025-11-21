#!/usr/bin/env node
import { program } from 'commander';
import chalk from 'chalk';
import Table from 'cli-table3';
import { ProductivityTracker } from './tracker.js';

const tracker = new ProductivityTracker();

program.name('agent-bench').description('Measure REAL AI coding productivity').version('1.0.0');

program
  .command('start <task>')
  .option('--ai', 'Task uses AI assistance')
  .option('--manual', 'Task without AI')
  .action(async (task, options) => {
    const aiAssisted = options.ai || !options.manual;
    const session = await tracker.startSession(task, aiAssisted);
    console.log(chalk.green(`✓ Session started: ${session.id}`));
    console.log(chalk.gray(`  Task: ${task}`));
    console.log(chalk.gray(`  AI Assisted: ${aiAssisted ? 'Yes' : 'No'}`));
  });

program
  .command('end <sessionId>')
  .option('-a, --added <lines>', 'Lines added', '0')
  .option('-d, --deleted <lines>', 'Lines deleted', '0')
  .option('-f, --files <count>', 'Files changed', '0')
  .action(async (sessionId, options) => {
    const metrics = {
      linesAdded: parseInt(options.added),
      linesDeleted: parseInt(options.deleted),
      filesChanged: parseInt(options.files),
    };

    const session = await tracker.endSession(sessionId, metrics);
    const duration = (session.duration || 0) / 60000;

    console.log(chalk.green(`✓ Session completed`));
    console.log(chalk.gray(`  Duration: ${duration.toFixed(1)} minutes`));
    console.log(chalk.gray(`  Changes: +${metrics.linesAdded}/-${metrics.linesDeleted} lines, ${metrics.filesChanged} files`));
  });

program
  .command('report')
  .action(async () => {
    const report = await tracker.generateReport();

    console.log(chalk.bold.cyan('\n📊 Productivity Report\n'));

    const table = new Table({
      head: ['Metric', 'Value'],
      style: { head: ['cyan'] },
    });

    table.push(
      ['Total Sessions', report.totalSessions],
      ['AI Assisted', report.aiSessions],
      ['Manual', report.manualSessions],
      ['Avg Time (AI)', `${(report.avgTimeAI / 60000).toFixed(1)} min`],
      ['Avg Time (Manual)', `${(report.avgTimeManual / 60000).toFixed(1)} min`],
      ['Productivity Delta', report.productivityDelta > 0 ? chalk.green(report.realDelta) : chalk.red(report.realDelta)]
    );

    console.log(table.toString());

    if (report.productivityDelta < 0) {
      console.log(chalk.yellow('\n⚠️  The Productivity Paradox:'));
      console.log(chalk.gray('AI-assisted tasks are actually SLOWER, but devs think they\'re faster.'));
    }
  });

program.parse();
