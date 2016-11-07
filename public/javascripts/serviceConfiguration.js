$(document).ready(function () {
    var addButtonEl = $('#btAddService');
    $("select[name='serviceddlist']").change(function () {
        var v = $(this).children(':selected').val();
        if (!v) {
            addButtonEl.attr('disabled', 'disabled');
        }
        else {
            addButtonEl.removeAttr("disabled");
        }
    });
});
