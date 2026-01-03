
/*--------------------------------------------------------------------------
  
  ステータス画面の上部ウィンドウに、クラスの説明文を表示します。
  
  作成者: CB
  
  更新履歴:
  2015/06/27 新規作成
  2016/ 1/06 MP(EP)&必殺ゲージ追加スクリプト対応で、併用した時はOT_AddStatusスクリプトの描画を優先するよう修正（作者じゃないけど）
  2016/ 1/12 一箇所MP(EP)&必殺ゲージ追加スクリプト対応の解除漏れがあった為修正（作者じゃないけど）
  2017/ 5/13 1.127対応（作者じゃないけど）
  2018/ 4/20 1.183対応（作者じゃないけど）
  
--------------------------------------------------------------------------*/

(function() {
	//ステータス画面にクラス説明文を表示
	//this._drawUnitClassDes(x, y)を追加
	var alias1 = UnitMenuTopWindow.drawWindowContent;
	UnitMenuTopWindow.drawWindowContent = function(x, y) {
		alias1.call(this, x, y);

		this._drawUnitClassDes(x, y);
	};

	//ユニット名の表示位置を変更
	UnitMenuTopWindow._drawUnitName = function(xBase, yBase) {
		var textui = this.getWindowTextUI();
		var color = textui.getColor();
		var font = textui.getFont();
		var length = this._getUnitTextLength();
		var x = xBase + 130;
		var y = yBase + 10;
		
		TextRenderer.drawText(x, y, this._unit.getName(), length, color, font);
	};

	//クラス情報の表示位置を変更
	UnitMenuTopWindow._drawUnitClass = function(xBase, yBase) {
		var textui = this.getWindowTextUI();
		var color = textui.getColor();
		var font = textui.getFont();
		var length = this._getClassTextLength();
		var x = xBase + 120;
		var y = yBase + 40;
		var cls = this._unit.getClass();
		
		UnitRenderer.drawDefaultUnit(this._unit, x, y, null);
		TextRenderer.drawText(x + 45, y + 13, cls.getName(), length, color, font);
	};

	//ユニットのレベルの表示位置を調整
	UnitMenuTopWindow._drawUnitLevel = function(xBase, yBase) {
		var x = xBase + 303;
		var y = yBase + 5;
		
		ContentRenderer.drawLevelInfo(x, y, this._unit);
	};

	//HPの表示位置を調整
	UnitMenuTopWindow._drawUnitHp = function(xBase, yBase) {
		var x = xBase + 303;
		var y = yBase + 35;
		var pic = root.queryUI('unit_gauge');
		
		ContentRenderer.drawUnitHpZoneEx(x, y, this._unit, pic, this._mhp);
	};

	//クラス説明文を表示
	UnitMenuTopWindow._drawUnitClassDes = function(xBase, yBase) {
		var textui = this.getWindowTextUI();
		var color = textui.getColor();
		var font = textui.getFont();
		var length = this._getClassDesTextLength();
		var x = xBase + 110;
		var y = yBase + 80;
		var cls = this._unit.getClass();
		
		TextRenderer.drawText(x, y, cls.getDescription(), length, color, font);
	};

	//クラス説明文の長さ
	UnitMenuTopWindow._getClassDesTextLength = function() {
		return 368;
	};

})();