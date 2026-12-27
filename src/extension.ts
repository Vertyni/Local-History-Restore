import * as vscode from 'vscode';
import * as path from 'path';
import { readdir, readFile, copyFile, mkdir } from 'node:fs/promises';

export function activate(context: vscode.ExtensionContext) {

	const disposable = vscode.commands.registerCommand('local-history-restore.restore', async () => {
		vscode.window.showInformationMessage('Hello World from Local History Restore!');

		await exec(context);
	});

	context.subscriptions.push(disposable);
}
export function deactivate() {}

interface HistoryFile {
	resource: string;
	entries: HistoryEntries[];
}
interface HistoryEntries {
	id: string;
	timestamp: number;
}

async function exec(context: vscode.ExtensionContext) {
	const workpath = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;

	if (!workpath) return;

	const recoveryThis = await vscode.window.showInformationMessage(
		vscode.l10n.t('The recovery folder will be created in this directory. Continue?'),
		{ modal: true },
		vscode.l10n.t('Yes'),
		vscode.l10n.t('No')
	);
	
	if (recoveryThis != vscode.l10n.t('Yes')) {
		return;
	}

	await mkdir(path.join(workpath, 'recovery'), { recursive: true });
	const recoveryName = await vscode.window.showInputBox({
		'title': vscode.l10n.t('Enter project name'),
		'placeHolder': vscode.l10n.t('my_project')
	});

	if (!recoveryName) {
		vscode.window.showInformationMessage(vscode.l10n.t('You haven’t specified the project name!'));
		return;
	}
	
	const historyDirectory = vscode.Uri.joinPath(context.globalStorageUri, '..', '..', 'History').fsPath;
	const historyFiles = await readdir(historyDirectory, { withFileTypes: true});

	for (let i = 0; i < historyFiles.length; i++) {

		const entry = historyFiles[i];

		if (entry.isDirectory()) {
			const directoryFolder = path.join(entry.parentPath, entry.name);
			const directoryFiles = await readdir(directoryFolder);

			if (directoryFiles.includes('entries.json')) {
				const entries = await readFile(path.join(directoryFolder, 'entries.json'), 'utf8');
				const parsedEntries: HistoryFile = JSON.parse(entries);

				if (parsedEntries['resource'].includes(recoveryName)) {
					const fileName: HistoryEntries[] = parsedEntries['entries'].sort((a, b) => a['timestamp'] - b['timestamp']);
					const oldFilePath = parsedEntries['resource'];

					await create_files(workpath, directoryFolder, fileName[0]['id'], oldFilePath.split('/'), recoveryName);
				}
			}
		}
	}

	vscode.window.showInformationMessage(vscode.l10n.t('Файлы успешно восстановлены!'));
}

async function create_files(workpath:string, directoryPath: string, oldFileName: string, oldFilePath: string[], projectName: string) {

	const fileIndex = oldFilePath.indexOf(projectName);
	const newFilePath = oldFilePath.slice(fileIndex + 1);
	const filePath = path.join(workpath, 'recovery', ...newFilePath);
	
	const dir = path.dirname(filePath)

	await mkdir(dir, { recursive: true });

	await copyFile(
		path.join(directoryPath, oldFileName),
		filePath
	);
}