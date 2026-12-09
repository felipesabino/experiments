import { EditorView, basicSetup } from "codemirror";
import { EditorState, Compartment } from "@codemirror/state";
import { javascript } from "@codemirror/lang-javascript";
import { linter, lintGutter, setDiagnostics } from "@codemirror/lint";
import { keymap } from "@codemirror/view";
import { indentWithTab } from "@codemirror/commands";

window.CM = { EditorView, basicSetup, EditorState, javascript, linter, lintGutter, setDiagnostics, keymap, indentWithTab, Compartment };
