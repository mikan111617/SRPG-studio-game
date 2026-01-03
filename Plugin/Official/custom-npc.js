
/*--------------------------------------------------------------------------
  
  イベントコマンドの「メッセージの表示」などで使用されるテキスト色とフォントを
  ユニットまたはNPC単位で切り替えれるようにします。
  
  使用方法:
  ユニットまたはNPCのカスタムパラメータに{textColor: 0xffff00, textFontId: 3}のように設定します。
  
  作成者:
  サファイアソフト
  http://srpgstudio.com/
  
  更新履歴:
  2016/11/02 _createMessageAnalyzerParamの引数にmessageViewParamを追加
  2016/08/19 公開
  
--------------------------------------------------------------------------*/

(function() {

var alias1 = BaseMessageView._createMessageAnalyzerParam;
BaseMessageView._createMessageAnalyzerParam = function(messageViewParam) {
	var data = null;
	var messageAnalyzerParam = alias1.call(this);
	
	if (messageViewParam.unit !== null) {
		data = getFontColorData(messageViewParam.unit.custom);
	}
	else if (messageViewParam.npc !== null) {
		data = getFontColorData(messageViewParam.npc.custom);
	}
	else {
		return messageAnalyzerParam;
	}
	
	if (typeof data.color !== 'undefined') {
		messageAnalyzerParam.color = data.color;
	}
	
	if (typeof data.font !== 'undefined') {
		messageAnalyzerParam.font = data.font;
	}
	
	return messageAnalyzerParam;
};

function getFontColorData(custom)
{
	var data = {};
	
	if (typeof custom.textColor !== 'undefined') {
		data.color = custom.textColor;
	}
	
	if (typeof custom.textFontId !== 'undefined') {
		data.font = root.getBaseData().getFontList().getDataFromId(custom.textFontId);
	}
	
	return data;
}

})();
