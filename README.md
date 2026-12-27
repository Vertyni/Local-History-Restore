# Local History Restore

### **English** | [Русский](README.ru.md)

The **VS Code** extension that restores a deleted project folder from the local history. It works even if it was installed after the files were lost.

### **How to use**:
1. Install the extension from [VS Code](https://marketplace.visualstudio.com/items?itemName=Vertyni.local-history-restore) or the releases.
2. Press Ctrl + Shift + P and enter Local History Restore.

   ![Select exec](images/select-exec.png)
3. Agree to create a folder and enter the project name (the folder that was opened via VS Code).

   ![Enter project name](images/enter-project-name.png)
4. Wait. The extension will automatically find all project files in the history and restore them.
5. Check the recovery folder; it will contain the restored files.

   ![Restored files](images/rectored-files.png)

### Only those files that remain in the VS Code history are restored.