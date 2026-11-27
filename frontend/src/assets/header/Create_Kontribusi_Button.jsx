/**
 * ==============================================================================
 * SCRIPT ADOBE AFTER EFFECTS: REBUILD TOMBOL "KONTRIBUSI" (AKSARA)
 * ==============================================================================
 * Script ini secara otomatis membangun ulang tombol "Kontribusi" persis 1:1 di After Effects:
 *  1. Layer Bentuk Pill (Kapsul) dengan sudut radius sempurna & warna #0F4C81
 *  2. Efek Drop Shadow halus
 *  3. Layer Bentuk Ikon "Circle Plus" vektor (lingkaran + tanda tambah berujung bulat)
 *  4. Layer Teks "Kontribusi" dengan font Plus Jakarta Sans Bold (atau fallback sistem)
 *  5. Null Controller master untuk memudahkan animasi, skala, dan posisi
 *  6. Opsi Animasi Pop-in Bounce halus
 *
 * Cara Menggunakan:
 *  1. Buka Adobe After Effects
 *  2. Klik menu: File > Scripts > Run Script File... (Berkas > Skrip > Jalankan...)
 *  3. Pilih file "Create_Kontribusi_Button.jsx"
 * ==============================================================================
 */

(function createKontribusiButton(thisObj) {
  // Pastikan berjalan dalam konteks After Effects
  if (typeof app === "undefined") {
    return;
  }

  // --- Palet Warna AKSARA ---
  var COLOR_PRIMARY = [15 / 255, 76 / 255, 129 / 255]; // #0F4C81 (Biru Tua AKSARA)
  var COLOR_WHITE = [1, 1, 1]; // #FFFFFF
  var COLOR_SHADOW = [0, 0, 0];

  // --- Buat Antarmuka Dialog ScriptUI ---
  var win = new Window("dialog", "Rebuild Tombol Kontribusi - AKSARA");
  win.orientation = "column";
  win.alignChildren = ["fill", "top"];
  win.spacing = 12;
  win.margins = 16;

  // Header teks
  var headerGroup = win.add("group");
  headerGroup.orientation = "column";
  headerGroup.alignChildren = ["left", "center"];
  headerGroup.spacing = 4;

  var titleText = headerGroup.add("statictext", undefined, "Rebuild Tombol Kontribusi");
  titleText.graphics.font = ScriptUI.newFont("Verdana", "BOLD", 13);
  var subtitleText = headerGroup.add(
    "statictext",
    undefined,
    "Membuat tombol vektor native 1:1 sesuai desain AKSARA FIF Telkom University."
  );

  // Panel Pengaturan
  var settingsPanel = win.add("panel", undefined, "Pengaturan Ukuran & Komposisi");
  settingsPanel.orientation = "column";
  settingsPanel.alignChildren = ["left", "top"];
  settingsPanel.spacing = 10;
  settingsPanel.margins = 14;

  // Pilihan Preset Resolusi
  var presetRow = settingsPanel.add("group");
  presetRow.add("statictext", undefined, "Pilihan Ukuran:");
  var presetDropdown = presetRow.add("dropdownlist", undefined, [
    "800 px Width (High-Res 800 x 263 px) — Rekomendasi",
    "400 px Width (UI Scale 400 x 131 px)",
    "116 px Width (Web 1x Scale 116 x 38 px)",
    "Kustom (Custom Width)"
  ]);
  presetDropdown.selection = 0; // Default: 800px

  // Input Ukuran Kustom (opsional)
  var customRow = settingsPanel.add("group");
  customRow.add("statictext", undefined, "Lebar Kustom (px):");
  var customInput = customRow.add("edittext", undefined, "800");
  customInput.characters = 8;
  customInput.enabled = false;

  presetDropdown.onChange = function () {
    if (presetDropdown.selection.index === 3) {
      customInput.enabled = true;
      customInput.active = true;
    } else {
      customInput.enabled = false;
      if (presetDropdown.selection.index === 0) customInput.text = "800";
      else if (presetDropdown.selection.index === 1) customInput.text = "400";
      else if (presetDropdown.selection.index === 2) customInput.text = "116";
    }
  };

  // Opsi Animasi & Controller
  var optionsPanel = win.add("panel", undefined, "Opsi Layer & Animasi");
  optionsPanel.orientation = "column";
  optionsPanel.alignChildren = ["left", "top"];
  optionsPanel.spacing = 8;
  optionsPanel.margins = 14;

  var chkBounce = optionsPanel.add("checkbox", undefined, "Tambahkan Animasi Pop-in Bounce (Smooth Keyframes)");
  chkBounce.value = true;

  var chkShadow = optionsPanel.add("checkbox", undefined, "Sertakan Efek Drop Shadow Lembut");
  chkShadow.value = true;

  var chkComp = optionsPanel.add(
    "checkbox",
    undefined,
    "Buat Komposisi Baru (jika tidak dicentang, gunakan comp yang aktif)"
  );
  chkComp.value = app.project.activeItem === null;

  // Tombol Aksi
  var buttonGroup = win.add("group");
  buttonGroup.alignment = ["right", "bottom"];
  var btnCancel = buttonGroup.add("button", undefined, "Batal");
  var btnBuild = buttonGroup.add("button", undefined, "Buat Tombol", { name: "ok" });

  btnCancel.onClick = function () {
    win.close();
  };

  btnBuild.onClick = function () {
    var widthVal = 800;
    if (presetDropdown.selection.index === 0) widthVal = 800;
    else if (presetDropdown.selection.index === 1) widthVal = 400;
    else if (presetDropdown.selection.index === 2) widthVal = 116;
    else {
      var parsed = parseFloat(customInput.text);
      if (!isNaN(parsed) && parsed > 20) widthVal = parsed;
    }

    win.close();
    executeButtonBuild(widthVal, chkBounce.value, chkShadow.value, chkComp.value);
  };

  win.center();
  win.show();

  // --- Fungsi Utama Pembangunan Tombol di After Effects ---
  function executeButtonBuild(btnWidth, addBounce, addShadow, forceNewComp) {
    app.beginUndoGroup("Rebuild Kontribusi Button (AKSARA)");

    try {
      // 1. Tentukan Komposisi
      var comp = app.project.activeItem;
      if (forceNewComp || !comp || !(comp instanceof CompItem)) {
        var compW = Math.max(1920, Math.round(btnWidth * 2));
        var compH = Math.max(1080, Math.round(btnWidth * 1.2));
        comp = app.project.items.addComp("Kontribusi Button Showcase", compW, compH, 1, 5, 30);
        comp.openInViewer();
      }

      var centerCompX = comp.width / 2;
      var centerCompY = comp.height / 2;

      // 2. Skala & Dimensi Proporsional Berdasarkan Lebar
      var btnHeight = Math.round(btnWidth * (263 / 800));
      var btnRadius = btnHeight / 2;
      var iconDiam = Math.round(btnWidth * (128 / 800));
      var iconStroke = Math.max(1.5, btnWidth * (11.5 / 800));
      var plusArm = Math.max(3, btnWidth * (24 / 800));
      var fontSize = Math.max(11, btnWidth * (83.5 / 800));
      var gap = Math.max(6, btnWidth * (55 / 800));

      // 3. Layer Bentuk 1: Pill Background
      var pillLayer = comp.layers.addShape();
      pillLayer.name = "Pill Background";

      var pillVectors = pillLayer.property("ADBE Root Vectors Group");
      var pillGroup = pillVectors.addProperty("ADBE Vector Group");
      pillGroup.name = "Pill Shape";
      var pillItems = pillGroup.property("ADBE Vectors Group");

      var rectShape = pillItems.addProperty("ADBE Vector Shape - Rect");
      rectShape.name = "Capsule";
      rectShape.property("ADBE Vector Rect Size").setValue([btnWidth, btnHeight]);
      rectShape.property("ADBE Vector Rect Roundness").setValue(btnRadius);

      var fill = pillItems.addProperty("ADBE Vector Graphic - Fill");
      fill.name = "Fill #0F4C81";
      fill.property("ADBE Vector Fill Color").setValue([COLOR_PRIMARY[0], COLOR_PRIMARY[1], COLOR_PRIMARY[2], 1]);

      // Drop Shadow opsional
      if (addShadow) {
        try {
          var effects = pillLayer.property("ADBE Effect Parade");
          var dropShadow = effects.addProperty("ADBE Drop Shadow");
          if (dropShadow) {
            dropShadow.property(1).setValue([0, 0, 0, 1]); // Color
            dropShadow.property(2).setValue(35); // Opacity ~14%
            dropShadow.property(3).setValue(90); // Direction downwards
            dropShadow.property(4).setValue(Math.max(2, btnWidth * (6 / 800))); // Distance
            dropShadow.property(5).setValue(Math.max(4, btnWidth * (16 / 800))); // Softness
          }
        } catch (errShadow) {
          // Drop Shadow effect fallback
        }
      }

      // 4. Layer Bentuk 2: Icon Circle Plus (Vector)
      var iconLayer = comp.layers.addShape();
      iconLayer.name = "Icon - Circle Plus";

      var iconVectors = iconLayer.property("ADBE Root Vectors Group");

      // Outer Circle
      var circleGroup = iconVectors.addProperty("ADBE Vector Group");
      circleGroup.name = "Outer Circle";
      var circleItems = circleGroup.property("ADBE Vectors Group");

      var circleShape = circleItems.addProperty("ADBE Vector Shape - Ellipse");
      circleShape.property("ADBE Vector Ellipse Size").setValue([iconDiam, iconDiam]);

      var circleStroke = circleItems.addProperty("ADBE Vector Graphic - Stroke");
      circleStroke.property("ADBE Vector Stroke Color").setValue([1, 1, 1, 1]);
      circleStroke.property("ADBE Vector Stroke Width").setValue(iconStroke);
      circleStroke.property("ADBE Vector Stroke Line Cap").setValue(2); // Round Cap

      // Plus Sign
      var plusGroup = iconVectors.addProperty("ADBE Vector Group");
      plusGroup.name = "Plus Cross";
      var plusItems = plusGroup.property("ADBE Vectors Group");

      // Vertical Bar
      var vGroup = plusItems.addProperty("ADBE Vector Shape - Group");
      vGroup.name = "Vertical Line";
      var vPath = new Shape();
      vPath.vertices = [[0, -plusArm], [0, plusArm]];
      vPath.closed = false;
      vGroup.property("ADBE Vector Shape").setValue(vPath);

      // Horizontal Bar
      var hGroup = plusItems.addProperty("ADBE Vector Shape - Group");
      hGroup.name = "Horizontal Line";
      var hPath = new Shape();
      hPath.vertices = [[-plusArm, 0], [plusArm, 0]];
      hPath.closed = false;
      hGroup.property("ADBE Vector Shape").setValue(hPath);

      var plusStroke = plusItems.addProperty("ADBE Vector Graphic - Stroke");
      plusStroke.property("ADBE Vector Stroke Color").setValue([1, 1, 1, 1]);
      plusStroke.property("ADBE Vector Stroke Width").setValue(iconStroke);
      plusStroke.property("ADBE Vector Stroke Line Cap").setValue(2); // Round Cap

      // 5. Layer Teks: "Kontribusi"
      var textLayer = comp.layers.addText("Kontribusi");
      textLayer.name = "Text - Kontribusi";

      var textProp = textLayer.property("Source Text");
      var textDoc = textProp.value;
      textDoc.text = "Kontribusi";
      textDoc.fontSize = fontSize;
      textDoc.fillColor = [1, 1, 1];
      textDoc.applyFill = true;
      textDoc.applyStroke = false;
      textDoc.justification = ParagraphJustification.LEFT_JUSTIFY;

      // Coba terapkan font Plus Jakarta Sans Bold, dengan fallback aman
      var fontCandidates = [
        "PlusJakartaSans-Bold",
        "PlusJakartaSans-ExtraBold",
        "PlusJakartaSans",
        "Plus Jakarta Sans",
        "Inter-Bold",
        "Arial-BoldMT",
        "Helvetica-Bold"
      ];
      for (var f = 0; f < fontCandidates.length; f++) {
        try {
          textDoc.font = fontCandidates[f];
          textProp.setValue(textDoc);
          break;
        } catch (errFont) {}
      }

      // 6. Perhitungan Posisi Relatif Presisi (Subpixel Centering)
      var textRect = textLayer.sourceRectAtTime(0, false);
      var textW = textRect.width;

      var totalContentWidth = iconDiam + gap + textW;
      var startX = -totalContentWidth / 2;

      // Posisikan Ikon
      var iconX = startX + iconDiam / 2;
      var iconY = 0;
      iconLayer.property("Position").setValue([iconX, iconY]);

      // Posisikan Teks
      var textX = startX + iconDiam + gap - textRect.left;
      var textY = -textRect.top - textRect.height / 2;
      textLayer.property("Position").setValue([textX, textY]);

      // Pill berada di titik tengah [0, 0]
      pillLayer.property("Position").setValue([0, 0]);

      // 7. Null Controller Utama (Master Parent)
      var masterNull = comp.layers.addNull();
      masterNull.name = "CONTROLLER - Tombol Kontribusi";
      masterNull.property("Position").setValue([centerCompX, centerCompY]);

      pillLayer.parent = masterNull;
      iconLayer.parent = masterNull;
      textLayer.parent = masterNull;

      // Urutkan layer agar rapi di timeline
      masterNull.moveToBeginning();
      textLayer.moveAfter(masterNull);
      iconLayer.moveAfter(textLayer);
      pillLayer.moveAfter(iconLayer);

      // 8. Tambahkan Animasi Pop-in Bounce Halus (Opsional)
      if (addBounce) {
        var scaleProp = masterNull.property("Transform").property("Scale");
        var fps = comp.frameRate || 30;

        // Keyframe Skala: 0% -> 108% -> 97% -> 100%
        scaleProp.setValueAtTime(0 / fps, [0, 0]);
        scaleProp.setValueAtTime(9 / fps, [108, 108]);
        scaleProp.setValueAtTime(14 / fps, [97, 97]);
        scaleProp.setValueAtTime(18 / fps, [100, 100]);

        // Keyframe Opacity
        var opProp = masterNull.property("Transform").property("Opacity");
        opProp.setValueAtTime(0 / fps, 0);
        opProp.setValueAtTime(4 / fps, 100);

        // Berikan kurva Easy Ease pada keyframe
        for (var k = 1; k <= scaleProp.numKeys; k++) {
          var easeIn = new KeyframeEase(0, 33.33);
          var easeOut = new KeyframeEase(0, 33.33);
          scaleProp.setTemporalEaseAtKey(k, [easeIn, easeIn, easeIn], [easeOut, easeOut, easeOut]);
        }
      }

      alert("Tombol 'Kontribusi' AKSARA berhasil dibuat di After Effects!\n\nLayer telah diatur rapi dan diparent ke Controller Null untuk mempermudah animasi.");
    } catch (err) {
      alert("Terjadi kesalahan saat membuat tombol:\n" + err.toString());
    } finally {
      app.endUndoGroup();
    }
  }
})(this);
