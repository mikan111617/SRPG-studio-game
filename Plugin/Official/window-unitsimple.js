
/*--------------------------------------------------------------------------
  
  マップ上で表示されるユニットの顔付きウインドウにレベルと経験値を表示します。
  経験値を表示することで、レベルアップが近いユニットを確認しやすくなります。
  
  作成者:
  サファイアソフト
  http://srpgstudio.com/
  
  更新履歴:
  2015/06/24 公開
  
--------------------------------------------------------------------------*/

(function() {

UnitSimpleRenderer._drawInfo = function(x, y, unit, textui) {
	var length = this._getTextLength();
	var color = textui.getColor();
	var font = textui.getFont();
	
	x += GraphicsFormat.FACE_WIDTH + this._getInterval();
	y += 32;
	TextRenderer.drawText(x, y, unit.getClass().getName(), length, color, font);
};

UnitSimpleRenderer._drawSubInfo = function(x, y, unit, textui) {
	x += GraphicsFormat.FACE_WIDTH + this._getInterval();
	y += 48;
	ContentRenderer.drawHp(x, y, unit.getHp(), ParamBonus.getMhp(unit));
	y += 20;
	ContentRenderer.drawLevelInfo(x, y, unit);
};

})();
